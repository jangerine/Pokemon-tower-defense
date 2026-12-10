/* ============================================================
   game.js - 수집/뽑기/강화/상점/보상 로직 (DOM 없음)
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, C = PTD.CFG, SP = PTD.SPECIES;
  const S = function () { return PTD.Save.data; };

  const Game = PTD.Game = {
    /** 능력치 계산: 레벨 + 각성(★) + 전투 중 강화 단계(tier) */
    calcStats: function (sid, lv, star, tier) {
      const s = SP[sid]; star = star || 0; tier = tier || 0;
      const d = Math.max(0, lv - s.lvBase);
      let atk = s.base.atk * (1 + s.gr.atk * d), spd = s.base.spd * (1 + s.gr.spd * d), range = s.base.range + s.gr.range * d;
      atk *= 1 + 0.12 * star; spd *= 1 + 0.04 * star; range += 0.06 * star;
      atk *= 1 + 0.35 * tier; spd *= 1 + 0.08 * tier; range += 0.15 * tier;
      return { atk: atk, spd: spd, range: range, dps: atk * spd };
    },
    maxLevel: function (sid) { return SP[sid].evolveTo ? SP[sid].evolveLv : C.MAX_LV; },
    levelCost: function (sid, lv) {
      const s = SP[sid]; return Math.max(10, Math.round(s.up[0] * Math.pow(s.up[1], lv - s.lvBase) / 5) * 5);
    },
    starCost: function (star) { return star + 1; },
    isOwned: function (id) { return !!S().owned[id]; },
    ownedInLine: function (id) {
      const line = SP[id].line, o = S().owned; return Object.keys(o).filter(function (k) { return SP[k].line === line; })[0] || null;
    },
    registerDex: function (id, kind) {
      const d = S().dex; if (kind === 'own') { d[id] = 'own'; } else if (!d[id]) { d[id] = 'seen'; }
    },
    dexCount: function () { const d = S().dex; return Object.keys(d).filter(function (k) { return d[k] === 'own' || d[k] === 'seen'; }).length; },

    levelUp: function (id) {
      const e = S().owned[id]; if (!e) return { ok: false, reason: '보유하지 않은 포켓몬입니다.' };
      if (e.lv >= Game.maxLevel(id)) return { ok: false, reason: SP[id].evolveTo ? '진화가 필요합니다.' : '최대 레벨입니다.' };
      const cost = Game.levelCost(id, e.lv); if (S().coins < cost) return { ok: false, reason: '코인이 부족합니다.' };
      S().coins -= cost; e.lv++; PTD.Save.commit(); return { ok: true, lv: e.lv, cost: cost };
    },
    /** 이상한사탕: 경험치 */
    CANDY_EXP: 150,
    expNeed: function (lv) { return 60 + 20 * lv; },
    useCandy: function (id, n) {
      const d = S(), e = d.owned[id]; if (!e) return { ok: false, reason: '보유하지 않은 포켓몬입니다.' };
      if (e.lv >= Game.maxLevel(id)) return { ok: false, reason: SP[id].evolveTo ? '진화가 필요합니다.' : '최대 레벨입니다.' };
      n = Math.min(n, d.candy); if (n <= 0) return { ok: false, reason: '이상한사탕이 없습니다.' };
      const from = e.lv, cap = Game.maxLevel(id); let used = 0;
      for (let i = 0; i < n && e.lv < cap; i++) {
        used++; e.exp = (e.exp || 0) + Game.CANDY_EXP;
        while (e.lv < cap && e.exp >= Game.expNeed(e.lv)) { e.exp -= Game.expNeed(e.lv); e.lv++; }
        if (e.lv >= cap) { e.exp = 0; break; }
      }
      d.candy -= used; PTD.Save.commit(true); return { ok: true, used: used, from: from, to: e.lv };
    },
    /** 무한모드 결과: 도달 웨이브에 따라 보석·이상한사탕 */
    infReward: function (w) { return { gems: Math.floor(w / 4), candy: Math.floor(w / 3) + Math.floor(w / 10) }; },
    finishInfinite: function (b) {
      const d = S(), w = Math.max(0, b.wave - 1), r = Game.infReward(w), prevBest = d.inf.best;
      if (w > prevBest) d.inf.best = w;
      d.gems += r.gems; d.candy += r.candy; d.stats.battles++; d.stats.kills += b.stats.kills; PTD.Save.commit(true);
      return { wave: w, gems: r.gems, candy: r.candy, best: d.inf.best, record: w > prevBest };
    },
    starUp: function (id) {
      const e = S().owned[id]; if (!e) return { ok: false, reason: '보유하지 않은 포켓몬입니다.' };
      if (e.star >= C.MAX_STAR) return { ok: false, reason: '이미 최대 각성입니다.' };
      const need = Game.starCost(e.star); if (e.dupes < need) return { ok: false, reason: '중복 포켓몬이 부족합니다.' };
      e.dupes -= need; e.star++; PTD.Save.commit(); return { ok: true, star: e.star };
    },
    evoTargets: function (id) { const e = SP[id] && SP[id].evolveTo; return Array.isArray(e) ? e.slice() : e ? [e] : []; },
    canEvolve: function (id) { const s = SP[id], e = S().owned[id]; return !!(s && e && s.evolveTo && e.lv >= s.evolveLv); },
    /** 진화. 갈래가 여러 개면 to 지정. 이미 가진 포켓몬으로 진화하면 합쳐져 조각이 된다 */
    evolve: function (id, to) {
      const s = SP[id], e = S().owned[id];
      if (!e || !s.evolveTo) return { ok: false, reason: '진화할 수 없습니다.' };
      const opts = Game.evoTargets(id); to = to || opts[0];
      if (opts.indexOf(to) < 0) return { ok: false, reason: '진화할 수 없는 대상입니다.' };
      if (e.lv < s.evolveLv) return { ok: false, reason: 'Lv.' + s.evolveLv + '이 필요합니다.' };
      const rq = PTD.evoReq(id, to), mats = S().mats;
      if (S().coins < rq.coins) return { ok: false, reason: '코인이 부족합니다.' };
      if (e.dupes < rq.shards) return { ok: false, reason: '중복 조각이 부족합니다. (' + rq.shards + '개 필요)' };
      if ((mats[rq.matType] || 0) < rq.mat) return { ok: false, reason: PTD.TYPES[rq.matType].n + ' 결정이 부족합니다. 레이드에서 모을 수 있어요.' };
      S().coins -= rq.coins; e.dupes -= rq.shards; mats[rq.matType] -= rq.mat;
      const have = S().owned[to]; let merged = false;
      if (have) { have.dupes += 1 + e.dupes; have.star = Math.max(have.star, e.star); have.lv = Math.max(have.lv, e.lv); merged = true; }
      else S().owned[to] = { lv: e.lv, dupes: e.dupes, star: e.star };
      delete S().owned[id];
      const t = S().team.map(function (x) { return x === id ? to : x; });
      S().team = t.filter(function (x, i) { return t.indexOf(x) === i; });
      Game.registerDex(to, 'own'); PTD.Save.commit(true); return { ok: true, to: to, merged: merged };
    },
    toggleTeam: function (id) {
      const t = S().team, i = t.indexOf(id);
      if (i >= 0) { if (t.length <= 1) return { ok: false, reason: '최소 1마리는 편성해야 합니다.' }; t.splice(i, 1); }
      else { if (t.length >= C.MAX_TEAM) return { ok: false, reason: '편성은 최대 ' + C.MAX_TEAM + '마리입니다.' }; if (!S().owned[id]) return { ok: false, reason: '보유하지 않은 포켓몬입니다.' }; t.push(id); }
      PTD.Save.commit(); return { ok: true };
    },
    teamEntries: function () {
      const o = S().owned; return S().team.filter(function (id) { return o[id]; }).map(function (id) { return { sid: id, lv: o[id].lv, star: o[id].star }; });
    },

    /* ---------- 뽑기 ---------- */
    /** 등급: 0 하 / 1 중 / 2 상 (최종진화·강한 포켓몬은 상) */
    GRADES: [{ id: 0, name: '하급', rate: 62, color: '#8a8f98' }, { id: 1, name: '중급', rate: 30, color: '#3c8de0' }, { id: 2, name: '상급', rate: 8, color: '#f0b429' }],
    /** 성능 점수: 최대 레벨 기준 DPS × 사거리 보정 (스킬 효과 보너스 약간) */
    power: function (id) {
      const s = SP[id], st = Game.calcStats(id, Game.maxLevel(id), 0, 0);
      return st.dps * (0.7 + 0.15 * st.range) * (1 + 0.05 * Object.keys(s.fx || {}).length);
    },
    gradeOf: function (id) {
      if (!Game._gr) {
        const ids = PTD.GACHA_POOL.reduce(function (a, l) { return a.concat(l); }, []);
        ids.sort(function (a, b) { return Game.power(b) - Game.power(a); });
        Game._gr = {}; const n = ids.length;
        ids.forEach(function (i, k) { Game._gr[i] = k < n * 0.2 ? 2 : k < n * 0.5 ? 1 : 0; });
        ids.forEach(function (i) { if ((SP[i].baseRarity != null ? SP[i].baseRarity : SP[i].rarity) >= 3) Game._gr[i] = 2; }); // 전설은 항상 상급
      }
      return Game._gr[id];
    },
    gradePool: function (gr) {
      Game._gp = Game._gp || {};
      if (!Game._gp[gr]) Game._gp[gr] = PTD.GACHA_POOL.reduce(function (a, l) { return a.concat(l); }, []).filter(function (id) { return Game.gradeOf(id) === gr; });
      return Game._gp[gr];
    },
    hourIdx: function () { return Math.floor(Date.now() / 3600000); },
    /** 시간별 배너: 상 1 / 중 2 / 하 2 (같은 시간엔 모두 같은 결과) */
    banner: function (h) {
      h = h == null ? Game.hourIdx() : h;
      let s = (h * 2654435761 + 12345) >>> 0;
      const rnd = function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      const pick = function (gr, n) {
        const p = Game.gradePool(gr).slice(), out = [];
        for (let i = 0; i < n && p.length; i++) out.push(p.splice(Math.floor(rnd() * p.length), 1)[0]);
        return out;
      };
      return { hour: h, nextAt: (h + 1) * 3600000, picks: [{ g: 2, ids: pick(2, 1) }, { g: 1, ids: pick(1, 2) }, { g: 0, ids: pick(0, 2) }] };
    },
    rollGrade: function (forceTop) {
      if (forceTop) return 2;
      let r = Math.random() * 100, acc = 0;
      for (let i = 0; i < Game.GRADES.length; i++) { acc += Game.GRADES[i].rate; if (r < acc) return i; }
      return 0;
    },
    /** n회 뽑기. 티켓 부족 시 null */
    pull: function (n) {
      const d = S(); if (d.tickets < n) return null;
      d.tickets -= n; const res = [], bn = Game.banner();
      for (let i = 0; i < n; i++) {
        d.pity++; d.pulls++;
        let gr = Game.rollGrade(d.pity >= C.GACHA_PITY); if (gr === 2) d.pity = 0;
        if (n >= 10 && i === n - 1 && gr < 1 && !res.some(function (r) { return r.grade >= 1; })) gr = 1; // 10연 중급 이상 1마리 보장
        const ids = bn.picks.filter(function (p) { return p.g === gr; })[0].ids;
        const id = ids[Math.floor(Math.random() * ids.length)];
        res.push(Object.assign({ id: id, rarity: SP[id].rarity, grade: gr }, Game.addSpecies(id)));
      }
      PTD.Save.commit(true); return res;
    },
    /** 포켓몬 획득 처리 (신규 / 중복 → 조각 or 코인) */
    addSpecies: function (id) {
      const d = S(), have = d.owned[id] ? id : null; // 151종 각각이 별개의 포켓몬 (진화형도 따로 뽑힘)
      if (!have) { d.owned[id] = { lv: SP[id].lvBase, dupes: 0, star: 0 }; Game.registerDex(id, 'own'); return { isNew: true, dupe: 0, coins: 0 }; }
      const e = d.owned[have];
      if (e.star >= C.MAX_STAR && e.dupes >= Game.starCost(C.MAX_STAR - 1)) { // 더 이상 쓸 곳이 없으면 코인으로 환산
        const c = 250 * (SP[id].rarity + 1); d.coins += c; return { isNew: false, dupe: 0, coins: c, into: have };
      }
      e.dupes++; return { isNew: false, dupe: 1, coins: 0, into: have };
    },

    /* ---------- 상점 ---------- */
    SHOP: [
      { id: 't1',  name: '뽑기권 1장',  desc: '보석으로 교환',  cost: { gems: 10 },  give: { tickets: 1 } },
      { id: 't10', name: '뽑기권 10장', desc: '보석 10% 할인', cost: { gems: 90 },  give: { tickets: 10 } },
      { id: 'c500',  name: '코인 주머니', desc: '코인 500',    cost: { gems: 5 },   give: { coins: 500 } },
      { id: 'c3000', name: '코인 상자',   desc: '코인 3,000',  cost: { gems: 25 },  give: { coins: 3000 } },
      { id: 'tc1', name: '뽑기권 1장',    desc: '코인으로 교환', cost: { coins: 2000 }, give: { tickets: 1 } },
      { id: 'tc5', name: '뽑기권 5장',    desc: '코인으로 교환 (10% 할인)', cost: { coins: 9000 }, give: { tickets: 5 } }
    ],
    buy: function (itemId) {
      const it = Game.SHOP.filter(function (x) { return x.id === itemId; })[0]; if (!it) return { ok: false, reason: '없는 상품입니다.' };
      const d = S();
      for (const k in it.cost) if (d[k] < it.cost[k]) return { ok: false, reason: (k === 'gems' ? '보석' : '코인') + '이 부족합니다.' };
      for (const k in it.cost) d[k] -= it.cost[k];
      for (const k in it.give) d[k] += it.give[k];
      PTD.Save.commit(true); return { ok: true, item: it };
    },
    today: function () { const t = new Date(); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); },
    canClaimDaily: function () { return S().daily !== Game.today(); },
    claimDaily: function () {
      if (!Game.canClaimDaily()) return { ok: false, reason: '오늘은 이미 받았습니다.' };
      const d = S(); d.daily = Game.today(); d.coins += 300; d.tickets += 1; d.gems += 5; PTD.Save.commit(true);
      return { ok: true, coins: 300, tickets: 1, gems: 5 };
    },
    REVIVE_COST: 30,
    dexReward: function (idx) {
      const m = PTD.DEX_MILESTONES[idx], d = S(); if (!m) return { ok: false };
      if (d.dexClaimed[m.n]) return { ok: false, reason: '이미 받았습니다.' };
      if (Game.dexCount() < m.n) return { ok: false, reason: '도감 등록이 부족합니다.' };
      d.dexClaimed[m.n] = true; d.gems += m.gems || 0; d.tickets += m.tickets || 0; PTD.Save.commit(true); return { ok: true, m: m };
    },

    /* ---------- 스테이지 ---------- */
    badgeCount: function (region) { region = region || 'kanto'; return Object.keys(S().badges).filter(function (k) { const s = PTD.STAGES[Number(k) - 1]; return s && !s.league && s.region === region; }).length; },
    isCleared: function (stageId) { return !!(S().stages[stageId] && S().stages[stageId].cleared); },
    hasBadge: function (stageId) { return !!S().badges[stageId]; },
    /** 그 체육관 마을로 가는 도로를 지났는지 (이미 체육관을 깼으면 지난 것으로 봄) */
    routeDone: function (gymId) {
      const done = function (id) { return !!(S().stages[id] && S().stages[id].cleared); };
      if (done(PTD.ROUTE_BASE + gymId)) return true;
      for (let k = gymId; k <= PTD.STAGES.length; k++) if (done(k)) return true;
      return false;
    },
    isUnlocked: function (stageId) {
      const st = PTD.stageById(stageId); if (!st) return false;
      if (st.infinite) return true;
      const done = function (id) { return !!(S().stages[id] && S().stages[id].cleared); };
      if (st.route) { // 스토리: 도로는 앞 도로를 깨면 열림 (조토 첫 도로는 관동 리그 클리어 필요)
        const i = PTD.ROUTES.indexOf(st); if (i === 0 || done(st.id)) return true;
        if (Game.routeDone(st.gymId)) return true; // 이전 세이브 호환 (체육관을 이미 깼다면 열림)
        if (i === 9 && !done(9)) return false;
        for (let j = i - 1; j < PTD.ROUTES.length; j += (j === i - 1 ? 1 : 1)) if (done(PTD.ROUTES[j].id)) return true;
        return false;
      }
      // 관장전: 앞 관장 + 그 마을 도로(스토리) 클리어
      let ok = stageId <= 1 || done(stageId) || done(stageId - 1);
      for (let k = stageId + 1; !ok && k <= PTD.STAGES.length; k++) if (done(k)) ok = true; // 이전 세이브 호환
      if (!Game.routeDone(stageId)) return false;
      if (st.requireBadges) return ok && Game.badgeCount(st.region) >= st.requireBadges;
      return ok;
    },
    /** 배지 이벤트: 배지 N개 모으면 보상 */
    badgeEvents: function (region) {
      region = region || 'kanto'; const cnt = Game.badgeCount(region);
      return (PTD.REGIONS[region].events || []).map(function (e) { const k = e.key || e.n; return Object.assign({}, e, { key: k, claimed: !!S().badgeClaimed[k], ready: cnt >= e.n }); });
    },
    claimBadgeEvent: function (key) {
      const d = S(); let e = null, region = null;
      Object.keys(PTD.REGIONS).forEach(function (r) { (PTD.REGIONS[r].events || []).forEach(function (x) { if (String(x.key || x.n) === String(key)) { e = x; region = r; } }); });
      if (!e) return { ok: false, reason: '없는 이벤트입니다.' };
      const k = e.key || e.n;
      if (d.badgeClaimed[k]) return { ok: false, reason: '이미 받았습니다.' };
      if (Game.badgeCount(region) < e.n) return { ok: false, reason: '배지가 부족합니다.' };
      d.badgeClaimed[k] = true; d.tickets += e.tickets || 0; d.gems += e.gems || 0; d.coins += e.coins || 0; PTD.Save.commit(true); return { ok: true, e: e };
    },
    /* ---------- 속성 레이드 ---------- */
    raidLeft: function () { const r = S().raid, t = Game.today(); if (r.day !== t) { r.day = t; r.used = 0; } return Math.max(0, PTD.RAID_DAILY - r.used); },
    matCount: function (type) { return S().mats[type] || 0; },
    raidUnlocked: function (raid) { return Game.isCleared(raid.requireStage) || Game.isCleared(PTD.ROUTE_BASE + raid.requireStage); }, // 해당 마을의 관장전 또는 도로 중 하나만 깨도 열림
    /** 입장 처리: 무료 횟수가 없으면 보석 사용 */
    enterRaid: function (raid) {
      if (!Game.raidUnlocked(raid)) return { ok: false, reason: '열려면 ' + (PTD.routeById(PTD.ROUTE_BASE + raid.requireStage) || { name: '스테이지 ' + raid.requireStage }).name + '(스토리) 또는 ' + ((PTD.STAGES[raid.requireStage - 1] || {}).name || '') + ' 클리어가 필요합니다.' };
      const d = S(); let paid = 0;
      if (Game.raidLeft() > 0) d.raid.used++;
      else { if (d.gems < PTD.RAID_EXTRA_GEMS) return { ok: false, reason: '오늘의 무료 입장을 모두 썼습니다. (추가 입장: 보석 ' + PTD.RAID_EXTRA_GEMS + ')' }; d.gems -= PTD.RAID_EXTRA_GEMS; paid = PTD.RAID_EXTRA_GEMS; }
      PTD.Save.commit(true); return { ok: true, paid: paid };
    },
    finishRaid: function (raid, b) {
      const d = S(), won = b.state === 'won', T = PTD.RAID_TIERS[raid.tier];
      const frac = won ? 1 : Math.min(1, b.stats.wavesCleared / raid.waves) * 0.5; // 패배해도 진행도의 절반만큼 지급
      const mat = Math.floor(raid.reward.mat * frac), coins = Math.floor(b.stats.coinsEarned * C.COIN_CONVERT);
      if (mat) d.mats[raid.type] = (d.mats[raid.type] || 0) + mat;
      d.coins += coins; d.stats.battles++; d.stats.kills += b.stats.kills; if (won) d.stats.wins++;
      PTD.Save.commit(true); return { won: won, mat: mat, matType: raid.type, coins: coins };
    },
    storySeen: function (k) { return !!S().story.seen[k]; },
    markStory: function (k) { S().story.seen[k] = true; PTD.Save.commit(); },
    /** 전투 종료 후 보상 지급 */
    finishBattle: function (stage, b) {
      const d = S(), won = b.state === 'won';
      const prev = d.stages[stage.id] || { cleared: false, stars: 0 };
      const first = !prev.cleared;
      let coins = Math.floor(b.stats.coinsEarned * C.COIN_CONVERT), tickets = b.stats.bossKills, gems = 0, stars = 0, newStars = 0, badge = null;
      if (won) {
        const ratio = b.lives / b.maxLives; stars = ratio >= 0.9 ? 3 : ratio >= 0.5 ? 2 : 1;
        coins += first ? stage.reward.coins : stage.repeat.coins;
        tickets += first ? stage.reward.tickets : stage.repeat.tickets;
        gems += first ? stage.reward.gems : 0;
        newStars = Math.max(0, stars - prev.stars); gems += newStars * 5;
        d.stages[stage.id] = { cleared: true, stars: Math.max(prev.stars, stars) };
        d.stats.wins++;
        if (stage.badge && !d.badges[stage.id]) { d.badges[stage.id] = true; badge = stage.badge; }
      }
      d.stats.battles++; d.stats.kills += b.stats.kills;
      d.coins += coins; d.tickets += tickets; d.gems += gems;
      PTD.Save.commit(true);
      return { won: won, coins: coins, tickets: tickets, gems: gems, stars: stars, first: first && won, newStars: newStars, badge: badge };
    }
  };

  /* ---- 초기 정리 ----
     1) 모든 포켓몬은 Lv.1 에서 시작: 기준 레벨(lvBase)을 1로 맞추고 성장 속도를 보정해 Lv.60 의 최종 강도는 그대로 유지
     2) 표시 희귀도를 뽑기 등급(하/중/상)과 일치시킴: 하급=일반, 중급=희귀, 상급=슈퍼희귀(전설은 전설 유지) */
  (function normalize() {
    const MAXL = PTD.CFG.MAX_LV;
    Object.keys(SP).forEach(function (id) {
      const s = SP[id], ob = s.lvBase || 1; if (ob <= 1 || s._norm) return; s._norm = true;
      const f = (MAXL - ob) / (MAXL - 1);
      ['atk', 'spd', 'range'].forEach(function (k) { if (s.gr && typeof s.gr[k] === 'number') s.gr[k] *= f; });
      if (s.up) s.up = [s.up[0], Math.pow(s.up[1], f)];
      s.lvBase = 1;
    });
    Object.keys(SP).forEach(function (id) {
      const s = SP[id]; if (!s.gacha || s.baseRarity != null) return;
      const gr = Game.gradeOf(id); s.baseRarity = s.rarity;
      s.rarity = gr === 0 ? 0 : gr === 1 ? 1 : (s.baseRarity >= 3 ? 3 : 2);
    });
  })();
})(typeof window !== 'undefined' ? window : globalThis);
