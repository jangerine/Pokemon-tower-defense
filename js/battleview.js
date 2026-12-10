/* ============================================================
   battle-ui.js - 전투 화면 컨트롤러 (HUD, 입력, 슬롯, 결과 창)
   Battle(로직) + Renderer(그리기) + DOM(HUD)을 이어 주는 얇은 계층입니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, C = PTD.CFG, T = C.TILE, SP = PTD.SPECIES, Game = PTD.Game, Save = PTD.Save, Sound = PTD.Sound, UI = PTD.UI;
  const $ = UI.$, esc = UI.esc, fmt = UI.fmt, ico = UI.ico, spr = UI.spr;
  const B = UI.B = { b: null, view: { selSlot: null, hover: null, selTower: null, target: null }, speed: 1, paused: false, last: 0, ended: false, finalized: false,
    skey: '', pkey: '', hud: {}, stageId: 0, canvas: null, ctx: null, wired: false, hoverT: 0 };
  const H = UI.handlers;

  function fit() {
    const wrap = $('#stageWrap'), cv = B.canvas; if (!wrap || !cv) return;
    const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
    const s = Math.min(w / C.W, h / C.H); cv.style.width = Math.floor(C.W * s) + 'px'; cv.style.height = Math.floor(C.H * s) + 'px';
  }
  function tileFrom(e) {
    const r = B.canvas.getBoundingClientRect(); const x = (e.clientX - r.left) * (C.W / r.width), y = (e.clientY - r.top) * (C.H / r.height);
    return { c: Math.floor(x / T), r: Math.floor(y / T) };
  }
  function setHud(id, val) { if (B.hud[id] === val) return; B.hud[id] = val; const el = $('#' + id); if (el) el.textContent = val; }
  function banner(text, cls) {
    const el = $('#banner'); if (!el) return; el.textContent = text; el.className = 'banner'; void el.offsetWidth; el.className = 'banner show ' + (cls || '');
  }

  function wire() {
    if (B.wired) return; B.wired = true;
    B.canvas = $('#gameCanvas'); B.ctx = B.canvas.getContext('2d');
    const cv = B.canvas;
    cv.addEventListener('pointermove', function (e) {
      if (!B.b || e.pointerType === 'touch') return; const t = tileFrom(e); B.view.hover = (t.c >= 0 && t.r >= 0 && t.c < C.COLS && t.r < C.ROWS) ? t : null;
    });
    cv.addEventListener('pointerleave', function () { B.view.hover = null; });
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); const b = B.b; if (!b) return; Sound.unlock();
      const t = tileFrom(e); if (e.pointerType === 'touch') { B.view.hover = t; clearTimeout(B.hoverT); B.hoverT = setTimeout(function () { B.view.hover = null; }, 500); }
      if (b.state === 'won' || b.state === 'lost' || B.paused) return;
      const tw = b.towerAt(t.c, t.r);
      if (tw) { B.view.selTower = tw; B.view.selSlot = null; Sound.play('click'); return; }
      if (B.view.selSlot != null) { // 1) 캐릭 선택 2) 칸 선택 3) 설치 버튼
        if (b.canPlaceAt(t.c, t.r)) { B.view.target = { c: t.c, r: t.r }; Sound.play('click'); } else UI.toast('여기에는 설치할 수 없어요.', true);
        return;
      }
      B.view.selTower = null;
    });
    $('#slots').addEventListener('click', function (e) {
      const el = e.target.closest('[data-slot]'); if (!el || !B.b) return; selectSlot(Number(el.dataset.slot));
    });
    g.addEventListener('resize', fit); g.addEventListener('orientationchange', function () { setTimeout(fit, 200); });
    if (g.ResizeObserver) new ResizeObserver(fit).observe($('#stageWrap'));
    document.addEventListener('keydown', function (e) {
      if (UI.cur !== 'battle' || !B.b) return;
      if (/^[1-6]$/.test(e.key)) { if (!B.paused) selectSlot(Number(e.key) - 1); }
      else if (e.key === ' ') { e.preventDefault(); if (!B.ended) togglePause(); }
      else if (e.key === 'Escape') { B.view.selSlot = null; B.view.selTower = null; B.view.target = null; }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden && UI.cur === 'battle' && B.b && !B.ended && !B.paused) togglePause(); });
  }
  function selectSlot(i) {
    const b = B.b; if (!b || B.paused || b.state === 'won' || b.state === 'lost') return; const s = b.team[i]; if (!s) return;
    if (B.view.selSlot === i) { B.view.selSlot = null; B.view.target = null; return; }
    if (s.placed >= C.MAX_COPIES) { UI.toast('더 이상 배치할 수 없습니다. (최대 ' + C.MAX_COPIES + ')', true); return; }
    if (b.coins < b.slotCost(i)) { UI.toast('코인이 부족합니다.', true); return; }
    B.view.selSlot = i; B.view.selTower = null; Sound.play('click');
  }

  UI.startBattle = function (stageId) {
    const stage = PTD.stageById(stageId); if (!stage) return;
    const team = Game.teamEntries(); if (!team.length) { UI.toast('편성된 포켓몬이 없습니다.', true); return; }
    wire(); UI.closeAll(); const s = Save.data.settings;
    B.stageId = stageId; B.b = new PTD.Battle(stage, team, { quality: s.quality, dmgText: s.dmgText });
    B.view = { selSlot: null, hover: null, selTower: null, target: null }; B.speed = s.speed; B.paused = false; B.ended = false; B.finalized = false; B.skey = ''; B.pkey = ''; B.hud = {};
    B.last = performance.now(); UI.cur = 'battle'; UI.showScreen('battle'); fit(); PTD.Renderer.prepare(B.b);
    $('#btnSpeed').textContent = 'x' + B.speed; $('#stageName').textContent = stage.name; UI.musicName = 'battle'; Sound.music('battle');
    setTimeout(fit, 50); updateHud(); buildSlots(true); buildPanel(true);
  };
  UI.leaveBattle = function (to) { B.b = null; UI.closeAll(); UI.go(to || 'stages'); };

  /* ---------- HUD ---------- */
  function updateHud() {
    const b = B.b; setHud('hudLives', b.lives + '/' + b.maxLives); setHud('hudCoins', fmt(Math.floor(b.coins)));
    setHud('hudWave', 'WAVE ' + Math.max(1, b.wave) + (b.stage.infinite ? '' : '/' + b.totalWaves));
    const bar = $('#hudWaveBar'), pct = (b.stage.infinite ? (b.wave % 10) * 10 : Math.round(b.wave / b.totalWaves * 100)) + '%'; if (B.hud.bar !== pct) { B.hud.bar = pct; bar.style.width = pct; }
    const bw = $('#btnWave'); let txt, dim = false, hide = false;
    if (b.state === 'won' || b.state === 'lost') hide = true;
    else if (b.state === 'prep') txt = '전투 시작';
    else if (b.canCallNext) txt = '다음 웨이브 ' + Math.ceil(b.nextIn) + '초';
    else { txt = '최종 웨이브!'; dim = true; }
    const k = hide + '|' + txt + '|' + dim; if (B.hud.bw !== k) { B.hud.bw = k; bw.style.display = hide ? 'none' : ''; bw.textContent = txt || ''; bw.classList.toggle('dim', dim); bw.classList.toggle('pulse', b.state === 'prep'); }
    const lv = $('#hudLivesBox'); if (lv) lv.classList.toggle('danger', b.lives <= b.maxLives * 0.3);
  }
  function buildSlots(force) {
    const b = B.b, sel = B.view.selSlot;
    const key = b.team.map(function (s, i) { return s.placed + (b.coins >= b.slotCost(i) ? 'a' : 'n'); }).join(',') + '|' + sel;
    if (!force && key === B.skey) return; B.skey = key;
    $('#slots').innerHTML = b.team.map(function (s, i) {
      const sp = SP[s.sid], cost = b.slotCost(i), maxed = s.placed >= C.MAX_COPIES, aff = b.coins >= cost;
      return '<button class="slot r' + sp.rarity + (sel === i ? ' sel' : '') + ((!aff || maxed) ? ' dim' : '') + '" data-slot="' + i + '">' + spr(s.sid, 36) + '<span class="sn">' + esc(sp.name) + (sp.atkType === 'splash' ? ' <b class="aoe">범위</b>' : '') + '</span><span class="sc">' + (maxed ? 'MAX' : ico('coin') + cost) + '</span><i class="cnt">' + s.placed + '/' + C.MAX_COPIES + '</i><i class="kb">' + (i + 1) + '</i></button>';
    }).join('');
    PTD.Sprites.paintAll($('#slots'));
  }
  function aoeTag(sp) { return sp.atkType === 'splash' ? '<span class="aoe">범위 공격</span> ' : sp.atkType === 'chain' ? '<span class="aoe">연쇄 공격</span> ' : sp.atkType === 'multi' ? '<span class="aoe">다중 공격</span> ' : ''; }
  function buildPanel(force) {
    const b = B.b; let t = B.view.selTower; if (t && b.towers.indexOf(t) < 0) { B.view.selTower = t = null; }
    const key = t ? t.uid + '|' + t.tier + '|' + t.mode + '|' + (b.coins >= b.upgradeCost(t)) + '|' + b.sellValue(t) : 'hint|' + b.state + '|' + B.view.selSlot + '|' + (B.view.target ? B.view.target.c + ',' + B.view.target.r : '') + '|' + (b.coins >= (B.view.selSlot != null ? b.slotCost(B.view.selSlot) : 0));
    if (!force && key === B.pkey) return; B.pkey = key; const el = $('#dockInfo');
    if (!t) {
      let msg;
      if (B.view.selSlot != null) {
        const s = b.team[B.view.selSlot], cs = b.slotCost(B.view.selSlot), tg = B.view.target, ok = tg && b.canPlaceAt(tg.c, tg.r) && b.coins >= cs;
        msg = '<b>' + esc(SP[s.sid].name) + '</b> ' + aoeTag(SP[s.sid]) + (tg ? '— 이 자리에 설치할까요?' : '— 설치할 칸을 눌러 주세요') +
          '<div class="tp-btns"><button class="btn xs ' + (ok ? 'blue' : 'dim') + '" data-act="bplace">설치 ' + ico('coin') + cs + '</button><button class="btn xs" data-act="bcancel">취소</button></div>';
      }
      else if (b.state === 'prep') msg = '아래 슬롯에서 포켓몬을 고르고 칸을 눌러 배치하세요. 준비가 끝나면 <b>전투 시작</b>!';
      else msg = '배치된 포켓몬을 누르면 강화·판매할 수 있어요. 웨이브는 자동으로 이어집니다.';
      el.innerHTML = '<div class="hintline">' + msg + '</div>'; el.classList.remove('tp'); return;
    }
    const sp = t.sp, cost = b.upgradeCost(t), stars = [];
    for (let i = 0; i < C.MAX_TIER; i++) stars.push('<i class="ico star' + (i < t.tier ? '' : ' off') + '"></i>');
    el.classList.add('tp');
    el.innerHTML = '<div class="tp-main">' + spr(t.sid, 40) + '<div><b>' + esc(sp.name) + '</b> <span class="mut">Lv.' + b.team[t.slot].lv + '</span> ' + aoeTag(sp) + '<div class="stars">' + stars.join('') + '</div></div></div>' +
      '<div class="tp-stats"><span>공격 <b>' + t.st.atk.toFixed(1) + '</b></span><span>속도 <b>' + t.st.spd.toFixed(2) + '</b></span><span>사거리 <b>' + t.st.range.toFixed(1) + '</b></span></div>' +
      '<div class="tp-btns"><button class="btn xs blue ' + (t.tier >= C.MAX_TIER || b.coins < cost ? 'dim' : '') + '" data-act="bup">' + (t.tier >= C.MAX_TIER ? '최대 강화' : '강화 ' + ico('coin') + cost) + '</button>' +
      '<button class="btn xs" data-act="bmode">' + PTD.TARGET_NAMES[t.mode] + '</button><button class="btn xs red" data-act="bsell">판매 +' + b.sellValue(t) + '</button><button class="btn xs" data-act="bclose">닫기</button></div>';
    PTD.Sprites.paintAll(el);
  }

  /* ---------- 이벤트 / 종료 ---------- */
  function drain() {
    const b = B.b, ev = b.events;
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      switch (e.type) {
        case 'shot': Sound.play('shot'); break; case 'hit': Sound.play('hit'); break; case 'kill': Sound.play(e.boss ? 'win' : 'kill'); break;
        case 'place': Sound.play('place'); break; case 'upgrade': Sound.play('upgrade'); break; case 'sell': Sound.play('sell'); break; case 'coin': Sound.play('coin'); break; case 'special': Sound.play('special'); break;
        case 'leak': Sound.play('leak'); { const w = $('#stageWrap'); w.classList.add('hurt'); setTimeout(function () { w.classList.remove('hurt'); }, 220); } break;
        case 'wave': Sound.play('wave'); banner(e.boss ? (B.b.stage.infinite ? 'BOSS WAVE ' : 'FINAL WAVE ') + e.w : 'WAVE ' + e.w, e.boss ? 'boss' : ''); break;
        case 'boss': Sound.play('boss'); { const st = B.b.stage; banner(st.raid ? '레이드 보스 ' + e.name + ' 등장!' : st.league ? '최후의 상대 ' + e.name + ' 등장!' : '관장 ' + st.leader + '의 ' + e.name + ' 등장!', 'boss'); } break;
        case 'lives': UI.toast('든든한 몸! 생명력 +' + e.n); break;
        case 'waveClear': UI.toast('웨이브 통과! +' + e.bonus + ' 코인'); break;
        case 'bonus': UI.toast('빠른 호출 보너스 +' + e.n + ' 코인'); break;
        case 'waveGold': UI.toast('나옹 계열 수입 +' + e.n + ' 코인'); break;
        case 'seen': { const d = Save.data.dex; if (!d[e.id]) { d[e.id] = 'seen'; Save.commit(); const n = (PTD.dexList().filter(function (x) { return x.id === e.id; })[0] || {}).name; if (n) UI.toast('도감 등록: ' + n); } } break;
        case 'win': if (!B.ended) { B.ended = true; Sound.play('win'); banner('STAGE CLEAR!', 'win'); setTimeout(winStory, 1500); } break;
        case 'lose': if (!B.ended) { B.ended = true; Sound.play('lose'); banner('GAME OVER', 'lose'); setTimeout(showDefeat, 1300); } break;
      }
    }
    ev.length = 0;
  }
  function stars(n) { let s = ''; for (let i = 1; i <= 3; i++) s += '<i class="ico star big' + (i <= n ? '' : ' off') + '"></i>'; return s; }
  /** 첫 클리어면 클리어 스토리(+리그면 에필로그) 후 결과창 */
  function winStory() {
    const id = B.stageId, k = 's' + id + 'post';
    if (B.b.stage.raid) { showResult(); return; }
    PTD.Story.auto(k, function () { if (B.b.stage.league) PTD.Story.auto(PTD.REGIONS[B.b.stage.region].epilogue, showResult); else showResult(); });
  }
  function showResult() {
    const b = B.b; if (!b || B.finalized) return; B.finalized = true; UI.closeAll();
    const st = b.stage;
    if (st.raid) { showRaidResult(st, b); return; }
    if (st.infinite) { showInfResult(b); return; }
    const r = Game.finishBattle(st, b), next = PTD.nextOf(B.stageId);
    const rew = [ico('coin') + ' 코인 +' + fmt(r.coins)]; if (r.tickets) rew.push(ico('ticket') + ' 뽑기권 +' + r.tickets); if (r.gems) rew.push(ico('gem') + ' 보석 +' + r.gems);
    UI.modal('<h2 class="res-title ' + (r.won ? 'win' : 'lose') + '">' + (r.won ? 'STAGE CLEAR!' : '패배...') + '</h2>' + (r.won ? '<div class="stars c">' + stars(r.stars) + '</div>' : '<p class="mut">WAVE ' + b.wave + '/' + b.totalWaves + '에서 쓰러졌다</p>') +
      (r.badge ? '<div class="badgeget">' + spr('badge' + r.badge.n, 64) + '<b>' + esc(r.badge.name) + ' 획득!</b></div>' : '') + '<div class="rewbox">' + rew.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div><p class="mut">처치 ' + b.stats.kills + '마리 · 보스 처치 ' + b.stats.bossKills + (r.won ? ' · 남은 생명력 ' + b.lives + '/' + b.maxLives : '') + (r.first ? '<br><b>첫 클리어 보너스 포함!</b>' : '') + '</p>' +
      '<div class="btncol">' + (r.won && next ? '<button class="btn red" data-act="bnext">다음 스테이지</button>' : '') + '<button class="btn" data-act="bretry">다시 도전</button><button class="btn" data-act="bexit">스테이지 선택</button></div>', 'small center');
  }
  function showInfResult(b) {
    const r = Game.finishInfinite(b);
    UI.modal('<h2 class="res-title ' + (r.record ? 'win' : 'lose') + '">' + (r.record ? '신기록!' : '게임 종료') + '</h2><p><b>WAVE ' + r.wave + '</b> 도달 <span class="mut">(최고 ' + r.best + ')</span></p>' +
      '<div class="rewbox"><div>' + ico('gem') + ' 보석 +' + r.gems + '</div><div>' + ico('candy') + ' 이상한사탕 +' + r.candy + '</div></div><p class="mut">처치 ' + b.stats.kills + '마리 · 이상한사탕은 포켓몬 관리에서 경험치로 쓸 수 있어요</p>' +
      '<div class="btncol"><button class="btn red" data-act="bretry">다시 도전</button><button class="btn" data-act="bexit">스테이지 선택</button></div>', 'small center');
  }
  function showRaidResult(st, b) {
    const r = Game.finishRaid(st, b), T = PTD.TYPES[st.type];
    const rew = [ico('coin') + ' 코인 +' + fmt(r.coins)]; if (r.mat) rew.unshift('<i class="mat" style="background:' + T.c + '"></i> ' + T.n + ' 결정 +' + r.mat);
    UI.modal('<h2 class="res-title ' + (r.won ? 'win' : 'lose') + '">' + (r.won ? 'RAID CLEAR!' : '레이드 실패...') + '</h2>' + (r.won ? '' : '<p class="mut">WAVE ' + b.wave + '/' + b.totalWaves + '에서 쓰러졌다 (진행도의 절반만큼 지급)</p>') +
      '<div class="rewbox">' + rew.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div><p class="mut">보유 ' + T.n + ' 결정 ' + Game.matCount(st.type) + '개 · 오늘 남은 무료 입장 ' + Game.raidLeft() + '회</p>' +
      '<div class="btncol"><button class="btn red" data-act="bretry">다시 도전</button><button class="btn" data-act="bexit">레이드 선택</button></div>', 'small center');
  }
  function showDefeat() {
    const b = B.b; if (!b || B.finalized) return; UI.closeAll(); const can = !b.revived && Save.data.gems >= Game.REVIVE_COST;
    UI.modal('<h2 class="res-title lose">GAME OVER</h2><p class="mut">WAVE ' + b.wave + '/' + b.totalWaves + '에서 생명력이 모두 사라졌다...</p><div class="btncol">' +
      (b.revived ? '' : '<button class="btn gold ' + (can ? '' : 'dim') + '" data-act="brevive">이어하기 ' + ico('gem') + Game.REVIVE_COST + '<br><small>필드의 적 제거 + 생명력 절반 회복 (1회)</small></button>') +
      '<button class="btn red" data-act="bresult">결과 확인</button></div>', 'small center');
  }
  function togglePause() {
    const b = B.b; if (!b || B.ended) return;
    if (B.paused) { B.paused = false; UI.closeModal(); B.last = performance.now(); return; }
    B.paused = true;
    UI.modal('<h2>일시정지</h2><div class="btncol"><button class="btn red" data-act="bresume">계속하기</button><button class="btn" data-act="brestart">다시 시작</button><button class="btn" data-act="fs">전체화면</button><button class="btn" data-act="bquit">포기하고 나가기</button></div>', 'small center');
  }

  H.bup = function () { const t = B.view.selTower, b = B.b; if (!t || !b) return; const r = b.upgrade(t); if (!r.ok) UI.toast(r.reason, true); };
  H.bsell = function () { const t = B.view.selTower, b = B.b; if (!t || !b) return; const r = b.sell(t); if (r.ok) { B.view.selTower = null; UI.toast('판매 +' + r.value + ' 코인'); } };
  H.bmode = function () { const t = B.view.selTower; if (t) B.b.cycleMode(t); };
  H.bclose = function () { B.view.selTower = null; };
  H.bcancel = function () { B.view.selSlot = null; B.view.target = null; };
  H.bplace = function () {
    const b = B.b, v = B.view; if (!b || v.selSlot == null || !v.target) { UI.toast('먼저 설치할 칸을 눌러 주세요.', true); return; }
    const r = b.place(v.selSlot, v.target.c, v.target.r);
    if (r.ok) { v.selSlot = null; v.target = null; v.selTower = r.tower; } else UI.toast(r.reason, true);
  };
  H.bresume = function () { if (B.paused) togglePause(); };
  H.brestart = function () { UI.confirm('현재 전투를 처음부터 다시 시작할까요?', function () { UI.startBattle(B.stageId); }, { yes: '다시 시작' }); };
  H.bquit = function () {
    UI.confirm('전투를 포기하고 나갈까요? 지금까지 번 코인의 일부만 받습니다.', function () {
      const b = B.b; if (b && !B.finalized) { B.finalized = true; const r = b.stage.raid ? Game.finishRaid(b.stage, b) : b.stage.infinite ? Game.finishInfinite(b) : Game.finishBattle(b.stage, b); if (r.coins) UI.toast('코인 +' + fmt(r.coins)); else if (r.candy != null) UI.toast('WAVE ' + r.wave + ' · 보석 +' + r.gems + ' · 사탕 +' + r.candy); }
      B.paused = false; UI.leaveBattle(b.stage.raid ? 'raid' : 'stages');
    }, { yes: '나가기' });
  };
  H.brevive = function () {
    const b = B.b; if (!b) return; if (Save.data.gems < Game.REVIVE_COST) { UI.toast('보석이 부족합니다.', true); return; }
    if (!b.revive()) return; Save.data.gems -= Game.REVIVE_COST; Save.commit(true); B.ended = false; UI.closeAll(); banner('이어하기!', 'win'); B.last = performance.now();
  };
  H.bresult = function () { showResult(); };
  H.bretry = function () { UI.closeAll(); if (B.stageId >= PTD.RAID_ID_BASE) UI.startRaid(B.stageId); else UI.startBattle(B.stageId); };
  H.bnext = function () { const n = PTD.nextOf(B.stageId); UI.closeAll(); if (n) UI.startBattle(n.id); };
  H.bexit = function () { UI.leaveBattle(B.stageId >= PTD.RAID_ID_BASE ? 'raid' : 'stages'); };
  H.bwave = function () {
    const b = B.b; if (!b || b.state === 'won' || b.state === 'lost' || B.paused) return;
    if (b.state === 'prep') { b.startWave(); } else if (!b.callNext()) UI.toast('이미 마지막 웨이브입니다.', true);
  };
  H.bspeed = function () { B.speed = B.speed % 3 + 1; $('#btnSpeed').textContent = 'x' + B.speed; Save.data.settings.speed = B.speed; Save.commit(); };
  H.bpause = function () { togglePause(); };

  /* ---------- 프레임 루프 (main.js가 매 프레임 호출) ---------- */
  let titleW = 0, titleH = 0;
  UI.frame = function (now) {
    if (UI.cur === 'title') {
      const tc = $('#titleCanvas'); if (!tc) return; const w = Math.max(160, Math.ceil(g.innerWidth / 3)), h = Math.max(120, Math.ceil(g.innerHeight / 3));
      if (w !== titleW || h !== titleH) { titleW = tc.width = w; titleH = tc.height = h; }
      PTD.Renderer.drawTitle(tc.getContext('2d'), w, h, now / 1000); return;
    }
    if (UI.cur !== 'battle' || !B.b) return;
    const b = B.b, dt = Math.min(0.05, (now - B.last) / 1000); B.last = now;
    if (!B.paused) for (let i = 0; i < B.speed; i++) b.update(dt);
    drain(); PTD.Renderer.draw(B.ctx, b, B.view, now / 1000); updateHud(); buildSlots(false); buildPanel(false);
  };
})(window);
