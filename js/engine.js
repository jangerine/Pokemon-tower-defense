/* ============================================================
   battle.js - 전투 로직 (경로·웨이브·타워·투사체·상태이상)
   DOM/Canvas를 전혀 사용하지 않는 순수 로직입니다.
   화면 표시는 render.js, 버튼/메뉴는 ui.js가 담당합니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, C = PTD.CFG, T = C.TILE, SP = PTD.SPECIES, EN = PTD.ENEMIES;

  function mulberry(seed) {
    let a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const DECO_BLOCK = { grass: 'tree', cave: 'stal', rock: 'stal', beach: 'palm', haunted: 'grave', volcano: 'lava', city: 'pylon', psychic: 'crystal', league: 'crystal', snow: 'stal', earth: 'boulder' };

  /** 스테이지 정의 -> 지도 데이터(경로 타일, 장애물, 장식) */
  PTD.buildMap = function (stage) {
    const cols = C.COLS, rows = C.ROWS, grid = [];
    for (let r = 0; r < rows; r++) { const row = []; for (let c = 0; c < cols; c++) row.push({ path: false, block: null, deco: 0 }); grid.push(row); }
    const wp = stage.path, pts = [], segs = [];
    wp.forEach(function (p) { pts.push({ x: (p[0] + 0.5) * T, y: (p[1] + 0.5) * T }); });
    let total = 0;
    for (let i = 0; i < wp.length - 1; i++) {
      const a = wp[i], b = wp[i + 1], dc = Math.sign(b[0] - a[0]), dr = Math.sign(b[1] - a[1]);
      let c = a[0], r = a[1];
      for (let n = 0; n < 64; n++) {
        if (r >= 0 && r < rows && c >= 0 && c < cols) grid[r][c].path = true;
        if (c === b[0] && r === b[1]) break; c += dc; r += dr;
      }
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      segs.push({ x0: pts[i].x, y0: pts[i].y, x1: pts[i + 1].x, y1: pts[i + 1].y, len: len, start: total }); total += len;
    }
    const R = mulberry(stage.id * 7919 + 13), near = [], far = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (grid[r][c].path) continue;
      let adj = false;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < rows && cc >= 0 && cc < cols && grid[rr][cc].path) adj = true; }
      (adj ? near : far).push([c, r]);
    }
    const shuffle = function (a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    shuffle(far); shuffle(near);
    const kind = DECO_BLOCK[stage.theme] || 'tree';
    far.slice(0, 11).forEach(function (p) { grid[p[1]][p[0]].block = kind; });
    near.slice(0, 3).forEach(function (p) { grid[p[1]][p[0]].block = kind; });
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const t = grid[r][c]; if (!t.path && !t.block && R() < 0.3) t.deco = 1 + Math.floor(R() * 3); }
    return { grid: grid, pts: pts, segs: segs, len: total, cols: cols, rows: rows };
  };

  function posAt(map, e) {
    const s = map.segs; let i = e.seg;
    while (i < s.length - 1 && e.dist > s[i].start + s[i].len) i++;
    e.seg = i; const sg = s[i], k = Math.min(1, Math.max(0, (e.dist - sg.start) / sg.len));
    e.x = sg.x0 + (sg.x1 - sg.x0) * k; e.y = sg.y0 + (sg.y1 - sg.y0) * k;
  }

  const PROJ_SPEED = { bolt: 560, wind: 440, sonic: 400, shadow: 300, psy: 360, ice: 360, dragon: 340, quake: 420, rock: 280, leaf: 330, ember: 300, bubble: 300, normal: 380 };
  const MODES = ['first', 'strong', 'weak', 'close'];
  PTD.TARGET_MODES = MODES;
  PTD.TARGET_NAMES = { first: '선두', strong: '강한 적', weak: '약한 적', close: '가까운 적' };

  class Battle {
    constructor(stage, team, opts) {
      opts = opts || {};
      this.stage = stage; this.map = PTD.buildMap(stage); this.waves = stage.infinite ? null : PTD.genWaves(stage);
      this.team = team.map(function (t) { return { sid: t.sid, lv: t.lv, star: t.star, placed: 0 }; });
      this.lives = this.maxLives = stage.lives; this.coins = stage.coins;
      this.towers = []; this.enemies = []; this.projs = []; this.fx = []; this.events = [];
      this.time = 0; this.state = 'prep'; this.wave = 0; this.totalWaves = stage.infinite ? Infinity : stage.waves;
      this.queue = []; this.nextAt = 0; this.waveInfo = {}; this.uid = 1;
      this.lifeBonusGiven = false; this.revived = false; this.shake = 0;
      this.quality = opts.quality === 0 ? 0 : 1; this.dmgText = opts.dmgText !== false;
      this.stats = { kills: 0, leaks: 0, coinsEarned: 0, bossKills: 0, wavesCleared: 0, damage: 0 };
      this.seen = {};
    }

    emit(type, data) { if (this.events.length < 300) this.events.push(Object.assign({ type: type }, data || {})); }
    addFx(o) { if (this.fx.length < 260) { o.t = 0; this.fx.push(o); } }
    gain(n) { this.coins += n; this.stats.coinsEarned += n; }

    /* ---------- 웨이브 ---------- */
    get nextIn() { return Math.max(0, this.nextAt - this.time); }
    get canCallNext() { return this.state === 'play' && this.wave < this.totalWaves; }
    startWave() {
      if (this.state === 'won' || this.state === 'lost' || this.wave >= this.totalWaves) return false;
      if (this.state === 'prep') this.state = 'play';
      const w = this.waves ? this.waves[this.wave] : PTD.genInfWave(this.wave + 1); this.wave++;
      if (w.w > 1) { const pb = 10 + (w.w - 1) * 3; this.gain(pb); this.emit('waveClear', { w: w.w - 1, bonus: pb }); } // 웨이브 하나를 넘길 때마다 수입
      let wg = 0; // 재물 캐릭터(나옹 계열)의 웨이브 수입
      for (const t of this.towers) { const g = t.sp.fx && t.sp.fx.waveGold; if (g) wg += Math.round(g.amt * (1 + 0.2 * (this.team[t.slot].star || 0) + 0.5 * (t.tier || 0))); }
      if (wg > 0) { this.gain(wg); this.emit('waveGold', { n: wg }); }
      const info = this.waveInfo[w.w] = { left: 0 }; let last = this.time;
      for (const gr of w.groups) for (let i = 0; i < gr.n; i++) {
        const at = this.time + gr.delay + i * gr.gap; last = Math.max(last, at);
        this.queue.push({ at: at, e: gr.e, hpMul: w.hpMul, bm: w.bossMul || 1, w: w.w }); info.left++;
      }
      this.queue.sort(function (a, b) { return a.at - b.at; });
      this.nextAt = last + C.WAVE_GAP;
      this.emit('wave', { w: w.w, boss: w.boss });
      return true;
    }
    /** 다음 웨이브를 앞당겨 호출 - 남은 대기시간만큼 보너스 코인 */
    callNext() {
      if (!this.canCallNext) return false;
      const bonus = Math.floor(this.nextIn * 0.6); this.startWave();
      if (bonus > 0) { this.gain(bonus); this.emit('bonus', { n: bonus }); }
      return true;
    }
    waveDone(w) {
      const info = this.waveInfo[w]; if (!info) return;
      info.left--;
      if (info.left === 0) { this.stats.wavesCleared++; if (w >= this.totalWaves) { const b = 10 + w * 3; this.gain(b); this.emit('waveClear', { w: w, bonus: b }); } }
    }
    spawnEnemy(q) {
      const def = EN[q.e]; if (!def) { this.waveDone(q.w); return; }
      const hp = def.kind === 'boss' ? def.hp * (q.bm || 1) : def.hp * q.hpMul;
      const e = { uid: this.uid++, id: q.e, def: def, hp: hp, maxHp: hp, dist: 0, seg: 0, x: 0, y: 0, w: q.w, slowT: 0, slowF: 1, stunT: 0, stunKind: '', burnT: 0, burnDps: 0,
        poisonT: 0, poisonDps: 0, stacks: 0, curseT: 0, curseM: 1, flash: 0, dead: false, ph: Math.random() * 6, scale: def.scale || 1 };
      e.rw = def.kind === 'boss' ? def.reward : Math.round(def.reward * (1 + 0.07 * (q.w - 1)));
      posAt(this.map, e); this.enemies.push(e);
      if (!this.seen[def.sprite]) { this.seen[def.sprite] = 1; this.emit('seen', { id: def.sprite }); }
      if (def.kind === 'boss') { this.shake = 0.4; this.emit('boss', { name: def.name }); }
    }

    /* ---------- 배치 / 강화 / 판매 ---------- */
    towerAt(c, r) { for (const t of this.towers) if (t.col === c && t.row === r) return t; return null; }
    canPlaceAt(c, r) {
      if (c < 0 || r < 0 || c >= this.map.cols || r >= this.map.rows) return false;
      const t = this.map.grid[r][c]; return !t.path && !t.block && !this.towerAt(c, r);
    }
    slotCost(i) {
      const s = this.team[i]; if (!s) return 0; const m = C.COPY_COST[Math.min(s.placed, C.COPY_COST.length - 1)];
      return Math.round(SP[s.sid].cost * m / 5) * 5;
    }
    place(i, c, r) {
      if (this.state === 'won' || this.state === 'lost') return { ok: false, reason: '전투가 끝났습니다.' };
      const s = this.team[i]; if (!s) return { ok: false, reason: '포켓몬을 선택하세요.' };
      if (s.placed >= C.MAX_COPIES) return { ok: false, reason: '더 이상 배치할 수 없습니다. (최대 ' + C.MAX_COPIES + ')' };
      if (!this.canPlaceAt(c, r)) return { ok: false, reason: '여기에는 배치할 수 없습니다.' };
      const cost = this.slotCost(i); if (this.coins < cost) return { ok: false, reason: '코인이 부족합니다.' };
      this.coins -= cost; s.placed++;
      const sp = SP[s.sid];
      const t = { uid: this.uid++, slot: i, sid: s.sid, sp: sp, col: c, row: r, x: (c + 0.5) * T, y: (r + 0.5) * T, tier: 0, spent: cost, cd: 0.3, anim: 0, shots: 0,
        mode: 'first', spawnT: 0.5, placedAt: this.time, facing: 0, st: null };
      this.refresh(t); this.towers.push(t);
      if (sp.fx.lives && !this.lifeBonusGiven) { this.lifeBonusGiven = true; this.lives += sp.fx.lives; this.maxLives += sp.fx.lives; this.emit('lives', { n: sp.fx.lives }); }
      this.addFx({ k: 'ball', x: t.x, y: t.y, life: 0.5 });
      this.emit('place'); return { ok: true, tower: t };
    }
    refresh(t) {
      const s = this.team[t.slot]; t.st = PTD.Game.calcStats(s.sid, s.lv, s.star, t.tier); t.rangePx = t.st.range * T;
    }
    upgradeCost(t) { return t.tier >= C.MAX_TIER ? 0 : Math.round(t.sp.cost * C.TIER_COST[t.tier] / 5) * 5; }
    upgrade(t) {
      if (t.tier >= C.MAX_TIER) return { ok: false, reason: '최대 강화입니다.' };
      const c = this.upgradeCost(t); if (this.coins < c) return { ok: false, reason: '코인이 부족합니다.' };
      this.coins -= c; t.spent += c; t.tier++; this.refresh(t); t.spawnT = 0.3;
      this.addFx({ k: 'ring', x: t.x, y: t.y, r0: 6, r1: 34, life: 0.4, color: '#ffe060' }); this.emit('upgrade'); return { ok: true };
    }
    sellValue(t) { return (this.time - t.placedAt < 5) ? t.spent : Math.floor(t.spent * 0.7); }
    sell(t) {
      const i = this.towers.indexOf(t); if (i < 0) return { ok: false };
      const v = this.sellValue(t); this.coins += v; this.towers.splice(i, 1); this.team[t.slot].placed--;
      this.addFx({ k: 'ring', x: t.x, y: t.y, r0: 4, r1: 22, life: 0.3, color: '#ffffff' }); this.emit('sell'); return { ok: true, value: v };
    }
    cycleMode(t) { t.mode = MODES[(MODES.indexOf(t.mode) + 1) % MODES.length]; return t.mode; }

    /* ---------- 갱신 ---------- */
    update(dt) {
      if (this.state === 'won' || this.state === 'lost') { this.updateFx(dt); return; }
      this.time += dt; if (this.shake > 0) this.shake -= dt;
      while (this.queue.length && this.queue[0].at <= this.time) this.spawnEnemy(this.queue.shift());
      if (this.state === 'play' && this.wave < this.totalWaves && this.time >= this.nextAt) this.startWave();
      this.updateEnemies(dt); this.updateTowers(dt); this.updateProjs(dt); this.updateFx(dt);
      let j = 0; for (let i = 0; i < this.enemies.length; i++) { const e = this.enemies[i]; if (!e.dead) this.enemies[j++] = e; } this.enemies.length = j;
      if (this.state === 'play' && this.wave >= this.totalWaves && !this.queue.length && !this.enemies.length) this.finish(true);
    }
    finish(won) { if (this.state === 'won' || this.state === 'lost') return; this.state = won ? 'won' : 'lost'; this.emit(won ? 'win' : 'lose'); }

    updateEnemies(dt) {
      const en = this.enemies, len = this.map.len;
      for (let i = 0; i < en.length; i++) {
        const e = en[i]; if (e.dead) continue;
        if (e.flash > 0) e.flash -= dt;
        if (e.burnT > 0) { e.burnT -= dt; this.dot(e, e.burnDps * dt); if (e.burnT <= 0) e.burnDps = 0; }
        if (e.poisonT > 0) { e.poisonT -= dt; this.dot(e, e.poisonDps * e.stacks * dt); if (e.poisonT <= 0) { e.stacks = 0; e.poisonDps = 0; } }
        if (e.slowT > 0) e.slowT -= dt; if (e.stunT > 0) e.stunT -= dt; if (e.curseT > 0) e.curseT -= dt;
        if (e.dead) continue;
        let sp = e.def.speed; if (e.stunT > 0) sp = 0; else if (e.slowT > 0) sp *= e.slowF;
        e.dist += sp * dt; e.ph += dt * (3 + sp * 0.06);
        if (e.dist >= len) { this.leak(e); continue; }
        posAt(this.map, e);
      }
    }
    dot(e, n) { e.hp -= n; this.stats.damage += n; if (e.hp <= 0) this.kill(e); }
    leak(e) {
      e.dead = true; this.lives -= e.def.atk; this.stats.leaks++; this.shake = 0.25;
      this.addFx({ k: 'txt', x: Math.min(C.W - 20, Math.max(20, e.x)), y: Math.min(C.H - 20, Math.max(20, e.y)), life: 1, text: '-' + e.def.atk, color: '#ff4040', big: true });
      this.emit('leak'); this.waveDone(e.w);
      if (this.lives <= 0) { this.lives = 0; this.finish(false); }
    }
    kill(e) {
      if (e.dead) return; e.dead = true;
      const r = e.rw; this.gain(r); this.stats.kills++;
      const boss = e.def.kind === 'boss'; if (boss) this.stats.bossKills++;
      this.emit('kill', { boss: boss }); this.puff(e.x, e.y, boss ? 18 : 6, '#ffffff');
      if (this.dmgText) this.addFx({ k: 'txt', x: e.x, y: e.y - 6, life: 0.8, text: '+' + r, color: '#ffd84a', small: true });
      if (boss) { this.shake = 0.5; this.addFx({ k: 'ring', x: e.x, y: e.y, r0: 10, r1: 90, life: 0.6, color: '#ffffff' }); }
      this.waveDone(e.w);
    }
    puff(x, y, n, color) {
      if (this.quality === 0) return;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 30 + Math.random() * 70; this.addFx({ k: 'p', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, life: 0.35 + Math.random() * 0.3, color: color, size: 2 + (Math.random() * 2 | 0) }); }
    }

    updateTowers(dt) {
      for (let i = 0; i < this.towers.length; i++) {
        const t = this.towers[i];
        if (t.anim > 0) t.anim -= dt; if (t.spawnT > 0) { t.spawnT -= dt; continue; }
        if (t.sp.fx && t.sp.fx.noAttack) continue; // 재물 캐릭터는 공격하지 않음
        t.cd -= dt; if (t.cd > 0) continue;
        const list = this.targets(t, t.sp.atkType === 'multi' ? t.sp.multi : 1);
        if (!list.length) { t.cd = 0; continue; }
        this.fire(t, list); t.cd = 1 / t.st.spd;
      }
    }
    targets(t, n) {
      const rr = t.rangePx + 6, rr2 = rr * rr, out = [];
      for (const e of this.enemies) { if (e.dead) continue; const dx = e.x - t.x, dy = e.y - t.y, d2 = dx * dx + dy * dy; if (d2 <= rr2) { e._d = d2; out.push(e); } }
      if (!out.length) return out;
      const m = t.mode;
      out.sort(m === 'first' ? function (a, b) { return b.dist - a.dist; } : m === 'strong' ? function (a, b) { return b.hp - a.hp; } : m === 'weak' ? function (a, b) { return a.hp - b.hp; } : function (a, b) { return a._d - b._d; });
      return out.slice(0, n);
    }
    fire(t, list) {
      const sp = t.sp; t.shots++; t.anim = 0.16; t.facing = Math.atan2(list[0].y - t.y, list[0].x - t.x);
      let dmg = t.st.atk, radius = sp.radius, big = false, crit = false;
      if (sp.special && t.shots % sp.special.every === 0) { dmg *= sp.special.mul; radius = sp.special.r; big = true; this.emit('special'); this.shake = 0.15; }
      if (sp.fx.crit && Math.random() < sp.fx.crit.ch) { dmg *= sp.fx.crit.mul; crit = true; }
      if (sp.atkType === 'chain') this.chain(t, list[0], dmg, crit);
      else if (sp.atkType === 'multi') { for (const e of list) this.shoot(t, e, dmg, radius, big, crit); }
      else this.shoot(t, list[0], dmg, radius, big, crit);
      if (sp.fx.coin && Math.random() < sp.fx.coin.ch) {
        this.gain(sp.fx.coin.amt); this.emit('coin');
        if (this.dmgText) this.addFx({ k: 'txt', x: t.x, y: t.y - 20, life: 0.7, text: '+' + sp.fx.coin.amt, color: '#ffd84a', small: true });
      }
      this.emit('shot', { kind: sp.proj });
    }
    shoot(t, e, dmg, radius, big, crit) {
      this.projs.push({ x: t.x, y: t.y - 6, px: t.x, py: t.y - 6, target: e, tx: e.x, ty: e.y, speed: PROJ_SPEED[t.sp.proj] || 320, dmg: dmg, radius: radius, big: big, crit: crit,
        kind: t.sp.proj, owner: t, type: t.sp.type, fx: t.sp.fx, baseAtk: t.st.atk, done: false, ang: 0 });
    }
    chain(t, first, dmg, crit) {
      const hit = [first], pts = [{ x: t.x, y: t.y - 8 }, { x: first.x, y: first.y }]; let cur = first;
      for (let i = 1; i < t.sp.chain; i++) {
        let best = null, bd = 95 * 95;
        for (const e of this.enemies) { if (e.dead || hit.indexOf(e) >= 0) continue; const dx = e.x - cur.x, dy = e.y - cur.y, d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = e; } }
        if (!best) break; hit.push(best); pts.push({ x: best.x, y: best.y }); cur = best;
      }
      const pseudo = { owner: t, type: t.sp.type, fx: t.sp.fx, baseAtk: t.st.atk, crit: crit };
      hit.forEach(function (e, i) { this.damage(e, dmg * Math.pow(0.85, i), pseudo, true); this.applyFx(e, pseudo); }, this);
      this.addFx({ k: 'bolt', pts: pts, life: 0.2, color: t.sid === 'zapdos' ? '#fff6a0' : '#ffe84a' });
    }
    updateProjs(dt) {
      const ps = this.projs;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i]; if (p.target && !p.target.dead) { p.tx = p.target.x; p.ty = p.target.y; }
        const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), step = p.speed * dt;
        p.px = p.x; p.py = p.y;
        if (d <= step + 3) { this.hit(p); p.done = true; } else { p.x += dx / d * step; p.y += dy / d * step; p.ang = Math.atan2(dy, dx); }
      }
      let j = 0; for (let i = 0; i < ps.length; i++) if (!ps[i].done) ps[j++] = ps[i]; ps.length = j;
    }
    hit(p) {
      if (p.radius > 0) {
        this.addFx({ k: 'ring', x: p.tx, y: p.ty, r0: 4, r1: p.radius, life: 0.28, color: this.typeColor(p.type) });
        this.puff(p.tx, p.ty, p.big ? 12 : 5, this.typeColor(p.type));
        for (const e of this.enemies) {
          if (e.dead) continue; const main = e === p.target;
          if (main || Math.hypot(e.x - p.tx, e.y - p.ty) <= p.radius + (e.scale > 1 ? 12 : 0)) { this.damage(e, p.dmg * (main ? 1 : 0.65), p, main); this.applyFx(e, p); }
        }
      } else if (p.target && !p.target.dead) {
        this.damage(p.target, p.dmg, p, true); this.applyFx(p.target, p); this.puff(p.tx, p.ty, 3, this.typeColor(p.type));
      }
      this.emit('hit');
    }
    typeColor(t) { return (PTD.TYPES[t] || { c: '#fff' }).c; }
    damage(e, raw, p, text) {
      if (e.dead) return;
      const def = e.def.def * (1 - (p.fx.ignoreDef || 0));
      const mult = PTD.typeMul(p.type, e.def.types) * (e.curseT > 0 ? e.curseM : 1);
      const dmg = Math.max(raw * 0.2, raw - def) * mult;
      e.hp -= dmg; e.flash = 0.1; this.stats.damage += dmg;
      if (text && this.dmgText && this.fx.length < 120) this.addFx({ k: 'txt', x: e.x + (Math.random() * 10 - 5), y: e.y - 12 * e.scale, life: 0.6, text: String(Math.max(1, Math.round(dmg))), color: mult > 1.2 ? '#ff8a3d' : mult < 0.9 ? '#a8aebc' : '#ffffff', big: !!p.crit || mult > 1.2 });
      if (e.hp <= 0) this.kill(e);
    }
    applyFx(e, p) {
      if (e.dead) return; const f = p.fx, boss = e.def.kind === 'boss';
      if (f.burn) { e.burnT = f.burn.dur; e.burnDps = Math.max(e.burnDps, p.baseAtk * f.burn.dps); }
      if (f.poison) { e.poisonT = f.poison.dur; e.stacks = Math.min(f.poison.max, e.stacks + 1); e.poisonDps = Math.max(e.poisonDps, p.baseAtk * f.poison.dps); }
      if (f.slow) { const fac = boss ? 1 - (1 - f.slow.f) * 0.5 : f.slow.f; if (e.slowT <= 0 || fac <= e.slowF) e.slowF = fac; e.slowT = Math.max(e.slowT, f.slow.dur); }
      if (f.stun && Math.random() < f.stun.ch) { e.stunT = Math.max(e.stunT, boss ? f.stun.dur * 0.4 : f.stun.dur); e.stunKind = f.stun.kind || 'shock'; }
      if (f.curse) { const was = e.curseT > 0; e.curseM = Math.max(was ? e.curseM : 1, f.curse.mul); e.curseT = f.curse.dur; }
    }
    updateFx(dt) {
      const a = this.fx; let j = 0;
      for (let i = 0; i < a.length; i++) {
        const f = a[i]; f.t += dt; if (f.t >= f.life) continue;
        if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; }
        else if (f.k === 'txt') f.y -= 22 * dt;
        a[j++] = f;
      }
      a.length = j;
    }

    /** 패배 후 보석으로 이어하기: 필드의 적 제거 + 생명력 절반 회복 */
    revive() {
      if (this.state !== 'lost' || this.revived) return false;
      this.revived = true; this.lives = Math.ceil(this.maxLives / 2);
      for (const e of this.enemies) { if (!e.dead) { e.dead = true; this.waveDone(e.w); this.puff(e.x, e.y, 4, '#ffffff'); } }
      this.enemies.length = 0; this.projs.length = 0; this.state = 'play'; this.nextAt = Math.max(this.nextAt, this.time + 4);
      return true;
    }
    get enemiesLeft() { return this.enemies.length + this.queue.length; }
  }
  PTD.Battle = Battle;
})(typeof window !== 'undefined' ? window : globalThis);
