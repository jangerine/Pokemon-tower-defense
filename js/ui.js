/* ============================================================
   ui.js - 메뉴 화면 UI (메인/스테이지/도감/뽑기/관리/상점/설정)
   게임 로직(game.js, battle.js)은 호출만 하고 직접 계산하지 않습니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, C = PTD.CFG, SP = PTD.SPECIES, Game = PTD.Game, Save = PTD.Save, Sound = PTD.Sound, Sprites = PTD.Sprites;
  const doc = document;
  const $ = function (s, r) { return (r || doc).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  const esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const fmt = function (n) { return Number(n).toLocaleString('ko-KR'); };
  const D = function () { return Save.data; };

  const UI = PTD.UI = { cur: 'title', curArg: null, handlers: {}, modals: [], mng: { sel: null, sort: 'lv' }, dexTab: 'all' };
  UI.$ = $; UI.$$ = $$; UI.esc = esc; UI.fmt = fmt;
  const ico = UI.ico = function (n) { return '<i class="ico ' + n + '"></i>'; };
  const spr = UI.spr = function (id, px, mode) { return '<canvas class="spr" data-sp="' + id + '"' + (mode ? ' data-mode="' + mode + '"' : '') + ' style="width:' + px + 'px;height:' + px + 'px"></canvas>'; };
  const rar = function (id) { return PTD.RARITY[SP[id].rarity]; };
  const tchip = UI.typeChip = function (t) { const T = PTD.TYPES[t]; return '<span class="tchip" style="background:' + T.c + '">' + T.n + '</span>'; };
  UI.resHtml = function () { const d = D(); return '<span class="chip">' + ico('coin') + '<b>' + fmt(d.coins) + '</b></span><span class="chip">' + ico('ticket') + '<b>' + fmt(d.tickets) + '</b></span><span class="chip">' + ico('gem') + '<b>' + fmt(d.gems) + '</b></span>'; };

  UI.on = function (name, fn) { UI.handlers[name] = fn; };
  UI.toast = function (msg, bad) {
    const root = $('#toastRoot'); if (!root) return; const t = doc.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg; root.appendChild(t);
    while (root.children.length > 3) root.removeChild(root.firstChild);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 300); }, 1900);
    if (bad) Sound.play('error');
  };
  UI.modal = function (html, cls) {
    const m = doc.createElement('div'); m.className = 'modal-back'; m.innerHTML = '<div class="win modal ' + (cls || '') + '">' + html + '</div>';
    $('#modalRoot').appendChild(m); Sprites.paintAll(m); UI.modals.push(m); return m;
  };
  UI.closeModal = function () { const m = UI.modals.pop(); if (m && m.parentNode) m.parentNode.removeChild(m); };
  UI.closeAll = function () { while (UI.modals.length) UI.closeModal(); };
  UI.confirm = function (msg, yes, opt) {
    opt = opt || {};
    const m = UI.modal('<h3>' + esc(opt.title || '확인') + '</h3><p class="pre">' + esc(msg) + '</p><div class="btnrow"><button class="btn" data-act="mclose">' + esc(opt.no || '취소') + '</button><button class="btn red" data-act="myes">' + esc(opt.yes || '확인') + '</button></div>', 'small');
    m._yes = yes; return m;
  };

  /* ---------- 화면 전환 ---------- */
  function showScreen(name) { ['title', 'view', 'battle'].forEach(function (n) { const el = $('#' + n); if (el) el.classList.toggle('active', n === name); }); }
  UI.showScreen = showScreen;
  const TITLES = { stages: '스테이지 선택', dex: '포켓몬 도감', gacha: '포켓몬 뽑기', manage: '포켓몬 관리', shop: '상점', raid: '속성 레이드', quest: '퀘스트', settings: '설정' };

  UI.go = function (name, arg) {
    Sound.unlock(); UI.closeAll(); UI.cur = name; UI.curArg = arg;
    if (name === 'title') { showScreen('title'); UI.renderTitle(); Sound.music('menu'); return; }
    const R = { stages: rStages, dex: rDex, gacha: rGacha, manage: rManage, raid: rRaid, quest: function () { return UI.rQuest(); }, shop: rShop, settings: rSettings }[name]; if (!R) return;
    const view = $('#view'), prev = $('.body', view), sc = prev && UI.lastScreen === name ? prev.scrollTop : 0;
    view.innerHTML = '<header class="bar"><button class="btn sm" data-act="back">뒤로</button><h2>' + TITLES[name] + '</h2><div class="res">' + UI.resHtml() + '</div></header><div class="body ' + name + '">' + R(arg) + '</div>';
    UI.lastScreen = name; Sprites.paintAll(view);
    $$('canvas[data-stage]', view).forEach(function (cv) { PTD.Renderer.mapPreview(cv, PTD.stageById(Number(cv.getAttribute('data-stage')))); });
    const body = $('.body', view); if (body) body.scrollTop = sc;
    showScreen('view'); if (UI.musicName !== 'menu') Sound.music('menu'); UI.musicName = 'menu';
  };
  UI.refresh = function () { if (UI.cur !== 'title' && UI.cur !== 'battle') UI.go(UI.cur, UI.curArg); };

  /* ---- 전체화면 ---- */
  UI.isFullscreen = function () { return !!(doc.fullscreenElement || doc.webkitFullscreenElement); };
  UI.toggleFullscreen = function () {
    const el = doc.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen, ex = doc.exitFullscreen || doc.webkitExitFullscreen;
    if (!req) { UI.toast('이 브라우저는 전체화면을 지원하지 않아요. (아이폰은 공유 → 홈 화면에 추가)', true); return; }
    try {
      if (UI.isFullscreen()) { if (ex) ex.call(doc); }
      else {
        const p = req.call(el, { navigationUI: 'hide' });
        if (p && p.then) p.then(function () { try { if (screen.orientation && screen.orientation.lock && g.innerWidth > g.innerHeight) screen.orientation.lock('landscape').catch(function () { }); } catch (e) { } }).catch(function () { UI.toast('전체화면을 열 수 없어요.', true); });
      }
    } catch (e) { UI.toast('전체화면을 열 수 없어요.', true); }
  };
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) { doc.addEventListener(ev, function () { if (UI.cur === 'title') UI.renderTitle(); else if (UI.cur === 'settings') UI.refresh(); }); });
  UI.renderTitle = function () {
    const d = D(); const items = [['stages', '게임 시작'], ['dex', '포켓몬 도감'], ['gacha', '포켓몬 뽑기'], ['manage', '포켓몬 관리'], ['raid', '속성 레이드'], ['quest', '퀘스트'], ['shop', '상점'], ['settings', '설정'], ['fs', UI.isFullscreen() ? '전체화면 해제' : '전체화면']];
    const chip = $('#acctChip'); if (chip && PTD.Accounts) chip.innerHTML = PTD.Accounts.chip() + '<button class="btn xs" data-act="alogout">계정 전환</button>';
    $('#mainMenu').innerHTML = items.map(function (it) {
      let badge = ''; if (it[0] === 'shop' && Game.canClaimDaily()) badge = '<em class="badge">!</em>'; if (it[0] === 'quest' && Game.questClaimable() > 0) badge = '<em class="badge">' + Game.questClaimable() + '</em>'; if (it[0] === 'gacha' && d.tickets > 0) badge = '<em class="badge">' + d.tickets + '</em>';
      if (it[0] === 'fs') return '<button class="menu-item" data-act="fs"><i class="cur"></i>' + it[1] + '</button>';
      return '<button class="menu-item" data-act="go" data-to="' + it[0] + '"><i class="cur"></i>' + it[1] + badge + '</button>';
    }).join('');
    UI.musicName = 'menu';
  };

  /* ---------- 스테이지 선택 ---------- */
  UI.region = null;
  function curRegion() { if (!UI.region) UI.region = Game.isCleared(9) ? 'johto' : 'kanto'; return UI.region; }
  function badgeCase(reg) {
    const d = D(), cnt = Game.badgeCount(reg), R = PTD.REGIONS[reg];
    const slots = PTD.STAGES.filter(function (s) { return !s.league && s.region === reg; }).map(function (s) {
      const has = !!d.badges[s.id];
      return '<div class="bslot ' + (has ? 'has' : '') + '" title="' + esc(s.badge.name) + '">' + spr('badge' + s.badge.n, 30, has ? '' : 'sil') + '<small>' + (has ? esc(s.badge.name.replace('배지', '')) : '?') + '</small></div>';
    }).join('');
    return '<div class="win bcase"><div class="bc-h"><b>' + R.name + ' 체육관 도전</b><span>배지 ' + cnt + ' / ' + R.gyms + '</span></div><div class="bslots">' + slots + '</div>' + badgeEvents(reg) +
      '<div class="bc-f"><button class="btn xs" data-act="replay" data-k="' + R.prologue + '">프롤로그 다시 보기</button>' + (Game.storySeen(R.epilogue === 'epilogue' ? 's9post' : 's18post') ? '<button class="btn xs" data-act="replay" data-k="' + R.epilogue + '">에필로그 다시 보기</button>' : '') + '</div></div>';
  }
  function badgeEvents(reg) {
    return '<div class="bevents"><b class="bev-h">배지 수집 이벤트</b>' + Game.badgeEvents(reg).map(function (e) {
      const rew = (e.tickets ? ico('ticket') + e.tickets + ' ' : '') + (e.gems ? ico('gem') + e.gems + ' ' : '') + (e.coins ? ico('coin') + fmt(e.coins) : '');
      return '<button class="bev ' + (e.claimed ? 'done' : e.ready ? 'ready' : '') + '" data-act="bclaim" data-k="' + e.key + '"><span>배지 ' + e.n + '개</span><em>' + rew + '</em><small>' + (e.claimed ? '받음' : e.ready ? '받기!' : Game.badgeCount(reg) + '/' + e.n) + '</small></button>';
    }).join('') + '<p class="mut">배지 8개를 모두 모으면 <b>' + (reg === 'johto' ? '조토 리그' : '포켓몬 리그') + '</b>가 열립니다.</p></div>';
  }
  function rInfinite() {
    const d = D(), I = PTD.INFINITE, best = d.inf.best, rows = [10, 20, 30, 50, 80].map(function (w) { const r = Game.infReward(w); return '<tr><td>WAVE ' + w + '</td><td>' + ico('gem') + r.gems + '</td><td>' + ico('candy') + r.candy + '</td></tr>'; }).join('');
    return '<div class="win card stage inf" data-act="stage" data-id="900"><canvas class="prev" data-stage="900"></canvas><div class="s-info"><div class="s-no">ENDLESS</div><h3>' + esc(I.name) + '</h3>' +
      '<p>쓰러질 때까지 끝없이 몰려옵니다. 10웨이브마다 보스가 나와요.</p><div class="s-row"><span>최고 기록 <b>WAVE ' + best + '</b></span><span>이상한사탕 보유 ' + ico('candy') + '<b>' + d.candy + '</b></span></div></div></div>' +
      '<div class="win infrew"><b>도달 웨이브별 보상</b><table><tr><th></th><th>보석</th><th>이상한사탕</th></tr>' + rows + '</table><p class="mut">보석은 4웨이브마다 1개, 이상한사탕은 3웨이브마다 1개 + 10웨이브마다 1개 추가. 이상한사탕은 포켓몬 관리 화면에서 경험치(' + Game.CANDY_EXP + ')로 쓸 수 있어요.</p></div>';
  }
  function rStages() {
    const d = D();
    const reg = curRegion();
    const tabs = Object.keys(PTD.REGIONS).map(function (r) { return '<button class="btn sm ' + (reg === r ? 'on' : '') + '" data-act="rtab" data-r="' + r + '">' + PTD.REGIONS[r].name + '</button>'; }).join('');
    const mode = UI.mode || 'story';
    const mtabs = '<div class="rtabs mtabs"><button class="btn sm ' + (mode === 'story' ? 'on' : '') + '" data-act="mtab" data-m="story">스토리 (도로)</button><button class="btn sm ' + (mode === 'gym' ? 'on' : '') + '" data-act="mtab" data-m="gym">관장전</button><button class="btn sm ' + (mode === 'inf' ? 'on' : '') + '" data-act="mtab" data-m="inf">무한모드</button></div>';
    if (mode === 'inf') return mtabs + rInfinite();
    const list = mode === 'story' ? PTD.ROUTES.filter(function (s) { return s.region === reg; }) : PTD.STAGES.filter(function (s) { return s.region === reg; });
    return mtabs + '<div class="rtabs">' + tabs + '</div>' + (mode === 'gym' ? badgeCase(reg) : '<div class="win storyhead"><b>스토리 모드</b><p class="mut">도로를 따라 마을로 향하세요. 도로를 클리어하면 그 마을의 <b>관장전</b>이 열립니다.</p></div>') + '<div class="stage-list">' + list.map(function (s) {
      const un = Game.isUnlocked(s.id), st = d.stages[s.id] || { stars: 0, cleared: false }, boss = PTD.ENEMIES[s.boss], has = !!d.badges[s.id];
      const stars = [1, 2, 3].map(function (i) { return '<i class="ico star' + (i <= st.stars ? '' : ' off') + '"></i>'; }).join('');
      if (s.route) {
        return '<div class="win card stage route ' + (un ? '' : 'locked') + (st.cleared ? ' done' : '') + '" data-act="' + (un ? 'stage' : 'locked') + '" data-id="' + s.id + '">' +
          '<canvas class="prev" data-stage="' + s.id + '"></canvas><div class="s-info"><div class="s-no">ROUTE → ' + esc(s.gym) + '</div><h3>' + esc(s.name) + '</h3><p>도로를 막은 야생 포켓몬 <b>' + esc(s.ace) + '</b> · 웨이브 ' + s.waves + '</p>' +
          '<div class="s-row">' + spr(boss.sprite, 36) + '<span class="mut">' + (st.cleared ? '도착 완료' : '마을로 가는 길') + '</span></div><div class="stars">' + stars + '</div>' +
          '<div class="s-rew">' + ico('coin') + fmt(st.cleared ? s.repeat.coins : s.reward.coins) + ' ' + ico('ticket') + (st.cleared ? s.repeat.tickets : s.reward.tickets) + (st.cleared ? '' : ' ' + ico('gem') + s.reward.gems) + '</div></div>' +
          (un ? '' : '<div class="lockov">' + ico('lock') + '<span>' + esc(PTD.routePrev(s.id) ? PTD.routePrev(s.id).name : '관동 리그') + ' 클리어 필요</span></div>') + '</div>';
      }
      return '<div class="win card stage ' + (un ? '' : 'locked') + '" data-act="' + (un ? 'stage' : 'locked') + '" data-id="' + s.id + '">' +
        '<canvas class="prev" data-stage="' + s.id + '"></canvas>' +
        '<div class="s-info"><div class="s-no">' + (s.league ? 'LEAGUE' : 'GYM ' + (s.id - (s.region === 'johto' ? 9 : 0))) + ' · ' + esc(s.gym) + '</div><h3>' + esc(s.name) + '</h3><p>' + (s.league ? (s.region === 'johto' ? '바다의 수호자' : '신호의 주인') : '관장 <b>' + esc(s.leader) + '</b>') + ' · ' + (PTD.TYPES[s.gymType] ? PTD.TYPES[s.gymType].n : '') + ' 타입</p>' +
        '<div class="s-row">' + spr(boss.sprite, 36) + '<span>에이스 <b>' + esc(s.ace) + '</b><br>웨이브 ' + s.waves + '</span><span class="sbadge' + (has ? '' : ' no') + '">' + spr('badge' + s.badge.n, 28, has ? '' : 'sil') + '</span></div>' +
        '<div class="stars">' + stars + '</div>' +
        '<div class="s-rew">' + ico('coin') + fmt(st.cleared ? s.repeat.coins : s.reward.coins) + ' ' + ico('ticket') + (st.cleared ? s.repeat.tickets : s.reward.tickets) + (st.cleared ? '' : ' ' + ico('gem') + s.reward.gems) + (has ? '' : ' · ' + esc(s.badge.name)) + '</div></div>' +
        (un ? '' : '<div class="lockov">' + ico('lock') + '<span>' + (s.league ? '배지 ' + s.requireBadges + '개 필요 (' + Game.badgeCount(s.region) + '/' + s.requireBadges + ')' : (Game.routeDone(s.id) ? esc(PTD.STAGES[s.id - 2].name) : esc(PTD.routeById(PTD.ROUTE_BASE + s.id).name + '(스토리)')) + ' 클리어 필요') + '</span></div>') + '</div>';
    }).join('') + '</div>';
  }
  UI.teamSel = [];
  function teamModal(stageId) {
    const d = D(); UI.teamSel = d.team.filter(function (id) { return d.owned[id]; }).slice(); UI.teamStage = stageId;
    const st = PTD.stageById(stageId);
    if (st.infinite) { UI.modal('<h3>' + esc(st.name) + '</h3><p class="mut">끝없이 이어지는 웨이브! 최고 기록 WAVE ' + d.inf.best + '. 도달한 웨이브만큼 보석과 이상한사탕을 받습니다. 출전 포켓몬을 고르세요.</p><div id="teamBox"></div>', 'wide'); renderTeamBox(); return; }
    if (st.route) { UI.modal('<h3>' + esc(st.name) + ' <small class="mut">→ ' + esc(st.gym) + '</small></h3><p class="mut">도로를 지키는 야생 포켓몬 ' + esc(st.ace) + '을(를) 쓰러뜨리면 ' + esc(st.gym) + '에 도착합니다. 출전 포켓몬을 고르세요.</p><div id="teamBox"></div>', 'wide'); renderTeamBox(); return; }
    UI.modal('<h3>' + esc(st.name) + ' - 관장 ' + esc(st.leader) + '</h3><p class="quote">"' + esc(st.quote) + '"</p><p class="mut">에이스 ' + esc(st.ace) + '을(를) 쓰러뜨리면 ' + esc(st.badge.name) + (st.league ? '(을)를 얻고 이야기가 마무리됩니다.' : '를 얻습니다.') + ' 최대 ' + C.MAX_TEAM + '마리까지 선택하세요. 전투 중 같은 포켓몬을 최대 ' + C.MAX_COPIES + '번 배치할 수 있습니다.</p><div class="btnrow rp"><button class="btn xs" data-act="replay" data-k="s' + stageId + 'pre" data-keep="1">스토리 보기</button>' + (Game.storySeen('s' + stageId + 'post') ? '<button class="btn xs" data-act="replay" data-k="s' + stageId + 'post" data-keep="1">클리어 스토리</button>' : '') + '</div><div id="teamBox"></div>', 'wide');
    renderTeamBox();
  }
  function renderTeamBox() {
    const box = $('#teamBox'); if (!box) return; const d = D();
    const ids = Object.keys(d.owned).sort(function (a, b) { return Game.calcStats(b, d.owned[b].lv, d.owned[b].star).dps - Game.calcStats(a, d.owned[a].lv, d.owned[a].star).dps; });
    const slots = []; for (let i = 0; i < C.MAX_TEAM; i++) { const id = UI.teamSel[i]; slots.push(id ? '<div class="tslot on" data-act="tpick" data-id="' + id + '">' + spr(id, 40) + '<small>' + esc(SP[id].name) + '</small></div>' : '<div class="tslot"><small>비어있음</small></div>'); }
    box.innerHTML = '<div class="tslots">' + slots.join('') + '</div><div class="pgrid">' + ids.map(function (id) {
      const e = d.owned[id], s = SP[id], on = UI.teamSel.indexOf(id) >= 0, st = Game.calcStats(id, e.lv, e.star);
      return '<div class="pcard sm r' + s.rarity + (on ? ' sel' : '') + '" data-act="tpick" data-id="' + id + '">' + spr(id, 48) + '<b>' + esc(s.name) + '</b><small>Lv.' + e.lv + ' · DPS ' + st.dps.toFixed(0) + '</small><small>' + ico('coin') + s.cost + '</small>' + (on ? '<i class="tick">' + ico('check') + '</i>' : '') + '</div>';
    }).join('') + '</div><div class="btnrow"><button class="btn" data-act="mclose">취소</button><button class="btn red" data-act="tstart">출격!</button></div>';
    Sprites.paintAll(box);
  }

  /* ---------- 포켓몬 관리 ---------- */
  function sortIds(ids, mode) {
    const d = D();
    return ids.sort(function (a, b) {
      if (mode === 'rar') return SP[b].rarity - SP[a].rarity || d.owned[b].lv - d.owned[a].lv;
      if (mode === 'no') return SP[a].no - SP[b].no;
      return d.owned[b].lv - d.owned[a].lv || SP[b].rarity - SP[a].rarity;
    });
  }
  function rManage() {
    const d = D(), ids = sortIds(Object.keys(d.owned), UI.mng.sort);
    if (!UI.mng.sel || !d.owned[UI.mng.sel]) UI.mng.sel = ids[0];
    const strip = []; for (let i = 0; i < C.MAX_TEAM; i++) { const id = d.team[i]; strip.push(id && d.owned[id] ? '<div class="tslot on" data-act="msel" data-id="' + id + '">' + spr(id, 36) + '</div>' : '<div class="tslot"><small>-</small></div>'); }
    const sorts = [['lv', '레벨순'], ['rar', '등급순'], ['no', '번호순']].map(function (s) { return '<button class="btn xs ' + (UI.mng.sort === s[0] ? 'on' : '') + '" data-act="msort" data-s="' + s[0] + '">' + s[1] + '</button>'; }).join('');
    const list = ids.map(function (id) {
      const e = d.owned[id], s = SP[id], inT = d.team.indexOf(id) >= 0;
      return '<div class="pcard r' + s.rarity + (UI.mng.sel === id ? ' sel' : '') + '" data-act="msel" data-id="' + id + '">' + spr(id, 48) + '<b>' + esc(s.name) + '</b><small>Lv.' + e.lv + (e.star ? ' ★' + e.star : '') + '</small>' + (inT ? '<i class="team-tag">팀</i>' : '') + (e.dupes ? '<i class="dupe-tag">+' + e.dupes + '</i>' : '') + '</div>';
    }).join('');
    return '<div class="mng"><div class="mng-l"><div class="team-strip"><span class="mut">현재 팀 ' + d.team.length + '/' + C.MAX_TEAM + '</span><div class="tslots">' + strip.join('') + '</div></div><div class="sortrow">' + sorts + '<span class="mut">보유 ' + ids.length + '마리</span></div><div class="pgrid">' + list + '</div></div><div class="mng-r win">' + detailHtml(UI.mng.sel) + '</div></div>';
  }
  function statRow(label, cur, nx, unit, dec) {
    const diff = nx != null ? nx - cur : 0; const f = function (v) { return Number(v).toFixed(dec); };
    return '<div class="srow"><span>' + label + '</span><b>' + f(cur) + unit + '</b>' + (nx != null && diff > 0.0001 ? '<em class="up">▲ ' + f(nx) + unit + '</em>' : '') + '</div>';
  }
  function detailHtml(id) {
    const d = D(), s = SP[id], e = d.owned[id]; if (!s || !e) return '<p class="mut">포켓몬을 선택하세요.</p>';
    const cur = Game.calcStats(id, e.lv, e.star), canLv = e.lv < Game.maxLevel(id), nx = canLv ? Game.calcStats(id, e.lv + 1, e.star) : null;
    const stars = []; for (let i = 0; i < C.MAX_STAR; i++) stars.push('<i class="ico star' + (i < e.star ? '' : ' off') + '"></i>');
    const lvCost = canLv ? Game.levelCost(id, e.lv) : 0, starNeed = e.star < C.MAX_STAR ? Game.starCost(e.star) : 0;
    let evo = '';
    if (s.evolveTo) {
      const ready = e.lv >= s.evolveLv;
      evo = Game.evoTargets(id).map(function (t) {
        const q = PTD.evoReq(id, t), have = Game.matCount(q.matType), tn = PTD.TYPES[q.matType];
        const ok = ready && d.coins >= q.coins && e.dupes >= q.shards && have >= q.mat;
        return '<button class="btn gold ' + (ok ? '' : 'dim') + '" data-act="mevolve" data-id="' + id + '" data-to="' + t + '">진화 → ' + esc(SP[t].name) + (d.owned[t] ? ' (합체)' : '') + (ready ? '' : ' (Lv.' + s.evolveLv + ')') +
          '<br><small>' + ico('coin') + fmt(q.coins) + ' · 조각 ' + e.dupes + '/' + q.shards + ' · <i class="mat" style="background:' + tn.c + '"></i>' + tn.n + ' 결정 ' + have + '/' + q.mat + '</small></button>';
      }).join('') + '<button class="btn xs" data-act="go" data-to="raid">결정 모으러 가기 (레이드)</button>';
    }
    const inT = d.team.indexOf(id) >= 0;
    return '<div class="dhead">' + spr(id, 96) + '<div><h3>' + esc(s.name) + '</h3><div>' + tchip(s.type) + ' <span class="rtag" style="background:' + rar(id).color + '">' + rar(id).name + '</span></div><div class="stars">' + stars.join('') + '</div><div class="mut">No.' + s.no + '</div></div></div>' +
      '<div class="lvline">Lv.<b>' + e.lv + '</b> / ' + Game.maxLevel(id) + (s.evolveTo && e.lv >= s.evolveLv ? ' <em class="up">진화 가능!</em>' : '') + '</div>' +
      statRow('공격력', cur.atk, nx && nx.atk, '', 1) + statRow('공격 속도', cur.spd, nx && nx.spd, '/초', 2) + statRow('사거리', cur.range, nx && nx.range, '칸', 2) +
      '<div class="srow"><span>초당 피해(DPS)</span><b>' + cur.dps.toFixed(1) + '</b>' + (nx ? '<em class="up">▲ ' + nx.dps.toFixed(1) + '</em>' : '') + '</div>' +
      '<div class="srow"><span>배치 비용</span><b>' + ico('coin') + s.cost + '</b></div>' +
      '<div class="traits"><b>' + esc(s.role) + '</b><ul>' + (s.atkType === 'splash' ? '<li><b style="color:#d2691e">범위 공격 (반경 ' + s.radius + ')</b></li>' : '') + s.traits.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p class="mut">' + esc(s.desc) + '</p></div>' +
      (canLv ? '<div class="candybox"><div class="xpbar"><i style="width:' + Math.min(100, Math.round((e.exp || 0) / Game.expNeed(e.lv) * 100)) + '%"></i></div><div class="xplab">경험치 ' + (e.exp || 0) + ' / ' + Game.expNeed(e.lv) + ' · 이상한사탕 ' + ico('candy') + '<b>' + d.candy + '</b></div><div class="btnrow"><button class="btn xs ' + (d.candy ? '' : 'dim') + '" data-act="mcandy" data-n="1" data-id="' + id + '">사탕 1개 (+' + Game.CANDY_EXP + ')</button><button class="btn xs ' + (d.candy ? '' : 'dim') + '" data-act="mcandy" data-n="10" data-id="' + id + '">사탕 10개</button></div></div>' : '') +
      '<div class="dupebox">중복 포켓몬 조각 <b>' + e.dupes + '</b>개' + (e.star < C.MAX_STAR ? ' (각성에 ' + starNeed + '개 필요)' : ' (최대 각성)') + '</div>' +
      '<div class="btncol">' +
      (canLv ? '<button class="btn blue ' + (d.coins >= lvCost ? '' : 'dim') + '" data-act="mlevel" data-id="' + id + '">레벨업 ' + ico('coin') + fmt(lvCost) + '</button>' : '<button class="btn dim" data-act="mnone">' + (s.evolveTo ? '진화가 필요합니다' : '최대 레벨') + '</button>') +
      (e.star < C.MAX_STAR ? '<button class="btn purple ' + (e.dupes >= starNeed ? '' : 'dim') + '" data-act="mstar" data-id="' + id + '">각성 ★' + (e.star + 1) + ' (조각 ' + starNeed + ')</button>' : '') + evo +
      '<button class="btn ' + (inT ? 'red' : '') + '" data-act="mteam" data-id="' + id + '">' + (inT ? '팀에서 빼기' : '팀에 넣기') + '</button></div>';
  }
  UI.evolveAnim = function (from, to) {
    const m = UI.modal('<div class="evo"><div class="evo-sprite flashing">' + spr(from, 160) + '</div><p class="evo-msg">...?</p></div>', 'small center');
    Sound.play('evolve');
    setTimeout(function () {
      if (!m.parentNode) return;
      $('.evo-sprite', m).classList.remove('flashing'); $('.evo-sprite', m).innerHTML = spr(to, 160); Sprites.paintAll(m);
      $('.evo-msg', m).innerHTML = '<b>' + esc(SP[from].name) + '</b> → <b>' + esc(SP[to].name) + '</b><br>진화 성공!';
      $('.evo', m).insertAdjacentHTML('beforeend', '<button class="btn red" data-act="mclose">확인</button>');
    }, 1700);
  };

  /* ---------- 뽑기 ---------- */
  function bannerHtml() {
    const bn = Game.banner(), d = D();
    return bn.picks.map(function (p) {
      const G = Game.GRADES[p.g];
      return p.ids.map(function (id) {
        return '<div class="pcell own bn" title="' + esc(SP[id].name) + '"><span class="rtag" style="background:' + G.color + '">' + G.name + '</span>' + spr(id, 40) + '<small>' + esc(SP[id].name) + '</small></div>';
      }).join('');
    }).join('');
  }
  function leftText() {
    const ms = Math.max(0, Game.banner().nextAt - Date.now()), m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000);
    return m + '분 ' + String(s).padStart(2, '0') + '초';
  }
  function rGacha() {
    const d = D(), left = Math.max(0, C.GACHA_PITY - d.pity);
    const rows = Game.GRADES.map(function (r) {
      return '<div class="rrow"><span class="rtag" style="background:' + r.color + '">' + r.name + '</span><b>' + r.rate + '%</b><span class="mut">' + Game.gradePool(r.id).length + '종 중 이번 시간 ' + (r.id === 2 ? 1 : 2) + '종</span></div>';
    }).join('');
    return '<div class="gacha-page"><div class="win banner-box"><h3>이번 시간 픽업 <small class="mut">(다음 교체 <b id="bnTimer">' + leftText() + '</b>)</small></h3><div class="pool-grid" id="bnGrid">' + bannerHtml() + '</div>' +
      '<div class="gball"><i class="big-ball idle"></i></div><p class="mut">상급 확정까지 <b>' + left + '</b>회 · 누적 ' + d.pulls + '회</p>' +
      '<div class="btnrow"><button class="btn red big" data-act="pull" data-n="1">1회 뽑기<br><small>' + ico('ticket') + '1</small></button><button class="btn gold big" data-act="pull" data-n="10">10회 뽑기<br><small>' + ico('ticket') + '10 · 중급 이상 1마리 보장</small></button></div>' +
      '<p class="mut">뽑기권 보유: ' + ico('ticket') + '<b>' + d.tickets + '</b> <button class="btn xs" data-act="go" data-to="shop">뽑기권 구하기</button></p></div>' +
      '<div class="win rates"><h3>등급별 확률</h3>' + rows + '<div class="btnrow"><button class="btn sm" data-act="pool">전체 목록 보기</button></div><p class="mut">뽑기 포켓몬은 <b>1시간마다</b> 바뀝니다. <b>성능(공격력·속도·사거리)</b> 상위 20%와 전설은 <b>상급</b>, 다음 30%는 <b>중급</b>, 나머지는 <b>하급</b>이에요. 같은 포켓몬이 또 나오면 <b>중복 조각</b>이 되어 각성(★)·진화에 쓰입니다.</p></div></div>';
  }
  setInterval(function () {
    const t = document.getElementById('bnTimer'); if (!t) return;
    if (Game.banner().nextAt - Date.now() <= 0 || t.dataset.h && +t.dataset.h !== Game.hourIdx()) { if (!UI.modals.length && UI.cur === 'gacha') UI.go('gacha'); return; }
    t.dataset.h = Game.hourIdx(); t.textContent = leftText();
  }, 1000);
  function poolModal() {
    const d = D(), bn = Game.banner(), pick = {};
    bn.picks.forEach(function (p) { p.ids.forEach(function (i) { pick[i] = 1; }); });
    const h = Game.GRADES.slice().reverse().map(function (r) {
      return '<div class="pool-g"><span class="rtag" style="background:' + r.color + '">' + r.name + ' ' + r.rate + '%</span><div class="pool-grid">' + Game.gradePool(r.id).map(function (id) {
        const own = !!d.owned[id]; return '<div class="pcell' + (own ? ' own' : '') + (pick[id] ? ' pick' : '') + '" title="' + esc(SP[id].name) + '">' + spr(id, 36) + '<small>' + String(SP[id].no).padStart(3, '0') + '</small></div>';
      }).join('') + '</div></div>';
    }).join('');
    UI.modal('<h3>뽑기 포켓몬 전체 목록</h3><p class="mut">테두리 강조 = 이번 시간 픽업 / 밝게 = 보유 중</p><div class="pool-wrap">' + h + '</div><div class="btnrow"><button class="btn red" data-act="mclose">닫기</button></div>', 'wide');
    Sprites.paintAll(document);
  }
  UI.playGacha = function (results) {
    const best = Math.max.apply(null, results.map(function (r) { return r.rarity; }));
    const m = UI.modal('<div class="gacha-stage g' + best + '"><div class="ball-wrap"><i class="big-ball"></i></div><p class="gmsg">몬스터볼이 흔들린다...</p><div class="btnrow"><button class="btn" data-act="gaskip">건너뛰기</button></div></div>', 'full');
    const stage = $('.gacha-stage', m), alive = function () { return !!m.parentNode; };
    let shakes = 0; const iv = setInterval(function () { if (!alive() || m._skipped) { clearInterval(iv); return; } shakes++; stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); Sound.play('gachaShake'); if (shakes >= 3) clearInterval(iv); }, 650);
    setTimeout(function () { if (!alive() || m._skipped) return; stage.classList.add('open'); Sound.play('gachaOpen'); }, 2200);
    setTimeout(function () { if (alive() && !m._skipped) reveal(0); }, 2900);
    function card(r) {
      const s = SP[r.id], rr = PTD.RARITY[r.rarity];
      const info = r.isNew ? '<span class="newtag">NEW!</span>' : (r.coins ? '<span class="dupetag">중복! 코인 +' + fmt(r.coins) + '</span>' : '<span class="dupetag">중복! 조각 +1</span>');
      return { s: s, rr: rr, info: info };
    }
    function reveal(i) {
      if (!alive()) return; const r = results[i], c = card(r);
      stage.className = 'gacha-stage g' + r.rarity + ' revealed';
      stage.innerHTML = '<div class="rev-card r' + r.rarity + '"><div class="rays"></div>' + spr(r.id, 160) + '<h2>' + esc(c.s.name) + '</h2><div><span class="rtag" style="background:' + c.rr.color + '">' + c.rr.name + '</span> ' + tchip(c.s.type) + '</div>' + c.info + '<p class="mut">' + esc(c.s.role) + '</p></div>' +
        '<div class="btnrow">' + (results.length > 1 ? '<button class="btn" data-act="gskip">건너뛰기</button>' : '') + '<button class="btn red" data-act="gnext">' + (i < results.length - 1 ? '다음 (' + (i + 1) + '/' + results.length + ')' : '확인') + '</button></div>';
      Sprites.paintAll(stage); Sound.play('reveal' + r.rarity); m._i = i;
    }
    function summary() {
      if (!alive()) return; stage.className = 'gacha-stage summary';
      stage.innerHTML = '<h3>뽑기 결과</h3><div class="sumgrid">' + results.map(function (r) { const s = SP[r.id]; return '<div class="pcard sm r' + r.rarity + '">' + spr(r.id, 48) + '<b>' + esc(s.name) + '</b>' + (r.isNew ? '<i class="newtag s">NEW</i>' : '<small>조각 +' + (r.coins ? '코인' : 1) + '</small>') + '</div>'; }).join('') + '</div>' +
        '<div class="btnrow"><button class="btn" data-act="gclose">닫기</button><button class="btn red" data-act="pull" data-n="' + results.length + '" data-again="1">한 번 더 (' + ico('ticket') + results.length + ')</button></div>';
      Sprites.paintAll(stage);
    }
    m._reveal = reveal; m._summary = summary; m._n = results.length; UI.gachaM = m;
  };

  /* ---------- 도감 ---------- */
  function rDex() {
    const d = D(), list = PTD.dexList(), tab = UI.dexTab, cnt = Game.dexCount();
    const tabs = [['all', '전체'], ['own', '보유'], ['wild', '야생']].map(function (t) { return '<button class="btn xs ' + (tab === t[0] ? 'on' : '') + '" data-act="dtab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    const items = list.filter(function (x) { const st = d.dex[x.id]; return tab === 'all' || (tab === 'own' && st === 'own') || (tab === 'wild' && st === 'seen'); }).map(function (x) {
      const st = d.dex[x.id];
      return '<div class="dcard ' + (st || 'none') + '" data-act="dinfo" data-id="' + x.id + '">' + spr(x.id, 56, st ? '' : 'sil') + '<small>No.' + String(x.no).padStart(3, '0') + '</small><b>' + (st ? esc(x.name) : '???') + '</b>' + (st === 'own' ? '<i class="ico ball"></i>' : '') + '</div>';
    }).join('');
    const ms = PTD.DEX_MILESTONES.map(function (m, i) {
      const done = d.dexClaimed[m.n], can = !done && cnt >= m.n;
      return '<button class="btn xs ' + (done ? 'dim' : can ? 'gold' : 'dim') + '" data-act="dreward" data-i="' + i + '">' + m.n + '종 ' + (m.gems ? ico('gem') + m.gems : '') + (m.tickets ? ico('ticket') + m.tickets : '') + (done ? ' 완료' : '') + '</button>';
    }).join('');
    return '<div class="dexhead"><div class="win"><b>도감 등록 ' + cnt + ' / ' + list.length + '</b><div class="bar2"><i style="width:' + Math.round(cnt / list.length * 100) + '%"></i></div><div class="ms">' + ms + '</div></div><div class="tabs">' + tabs + '</div></div><div class="dgrid">' + (items || '<p class="mut">표시할 포켓몬이 없습니다.</p>') + '</div>';
  }
  function dexInfo(id) {
    const x = PTD.dexList().filter(function (e) { return e.id === id; })[0]; if (!x) return; const st = D().dex[id], s = SP[id];
    let h = '<div class="dhead">' + spr(id, 96, st ? '' : 'sil') + '<div><h3>' + (st ? esc(x.name) : '???') + '</h3><div class="mut">No.' + String(x.no).padStart(3, '0') + '</div>' + (st ? '<div>' + x.types.map(tchip).join(' ') + '</div>' : '') + '<div class="mut">' + (st === 'own' ? '보유 중' : st === 'seen' ? '야생에서 발견' : '아직 만나지 못했어요') + '</div></div></div>';
    if (st) h += '<p>' + esc(x.desc || '야생에서 나타나 길을 막는 포켓몬.') + '</p>';
    if (st === 'own' && s) { const b = s.base; h += '<div class="srow"><span>역할</span><b>' + esc(s.role) + '</b></div><div class="srow"><span>기본 능력치</span><b>공격 ' + b.atk + ' · 속도 ' + b.spd + ' · 사거리 ' + b.range + '</b></div>'; if (s.evolveTo) h += '<div class="srow"><span>진화</span><b>Lv.' + s.evolveLv + ' → ' + Game.evoTargets(id).map(function (t) { return esc(SP[t].name); }).join(' / ') + '</b></div>'; }
    h += '<div class="btnrow"><button class="btn red" data-act="mclose">닫기</button></div>';
    UI.modal(h, 'small');
  }

  /* ---------- 속성 레이드 ---------- */
  function matChip(type, n) { const t = PTD.TYPES[type]; return '<span class="matchip' + (n ? '' : ' zero') + '"><i class="mat" style="background:' + t.c + '"></i>' + t.n + ' <b>' + n + '</b></span>'; }
  function rRaid() {
    const d = D(), left = Game.raidLeft();
    const mats = PTD.MAT_TYPES.map(function (t) { return matChip(t, Game.matCount(t)); }).join('');
    const rows = PTD.MAT_TYPES.map(function (type, ti) {
      const rs = PTD.RAIDS.filter(function (r) { return r.type === type; }), t = PTD.TYPES[type], bid = PTD.ENEMIES[rs[0].boss].sprite;
      const btns = rs.map(function (r) {
        const T = PTD.RAID_TIERS[r.tier], un = Game.raidUnlocked(r);
        return '<button class="btn sm ' + (un ? '' : 'dim') + '" data-act="' + (un ? 'raidgo' : 'raidlock') + '" data-id="' + r.id + '">' + T.name + '<br><small>' + (un ? '결정 +' + T.mat : (PTD.routeById(PTD.ROUTE_BASE + T.req) ? PTD.routeById(PTD.ROUTE_BASE + T.req).name : '스테이지 ' + T.req) + ' 클리어') + '</small></button>';
      }).join('');
      return '<div class="win raidrow">' + spr(bid, 48) + '<div class="rr-i"><b>' + tchip(type) + ' ' + esc(rs[0].ace) + '</b><span class="mut">보유 ' + t.n + ' 결정 ' + Game.matCount(type) + '</span></div><div class="rr-b">' + btns + '</div></div>';
    }).join('');
    return '<div class="win raidhead"><b>오늘 남은 무료 입장 ' + left + '/' + PTD.RAID_DAILY + '</b><span class="mut">입장권이 없으면 ' + ico('gem') + PTD.RAID_EXTRA_GEMS + '로 추가 입장</span>' +
      '<p class="mut">레이드에서 얻은 <b>속성 결정</b>과 <b>중복 조각</b>, 코인으로 포켓몬을 진화시킵니다. 진화 목표 포켓몬의 속성 결정이 필요해요.</p></div>' +
      '<div class="win matbox"><b>내 속성 결정</b><div class="matchips">' + mats + '</div></div><div class="raidlist">' + rows + '</div>';
  }
  UI.startRaid = function (id) {
    const raid = PTD.raidById(id); if (!raid) return;
    if (!Game.teamEntries().length) { UI.toast('편성된 포켓몬이 없습니다.', true); return; }
    const r = Game.enterRaid(raid); if (!r.ok) { UI.toast(r.reason, true); return; }
    if (r.paid) UI.toast('보석 ' + r.paid + '개로 추가 입장!');
    UI.startBattle(id);
  };

  /* ---------- 상점 ---------- */
  function rShop() {
    const d = D(), can = Game.canClaimDaily();
    const items = Game.SHOP.map(function (it) {
      const cost = Object.keys(it.cost).map(function (k) { return ico(k === 'gems' ? 'gem' : 'coin') + fmt(it.cost[k]); }).join(' ');
      const give = Object.keys(it.give).map(function (k) { return ico(k === 'tickets' ? 'ticket' : 'coin') + fmt(it.give[k]); }).join(' ');
      return '<div class="win shopitem"><div><b>' + esc(it.name) + '</b><div class="mut">' + esc(it.desc) + '</div><div>' + give + '</div></div><button class="btn ' + (Object.keys(it.cost).every(function (k) { return d[k] >= it.cost[k]; }) ? 'blue' : 'dim') + '" data-act="buy" data-id="' + it.id + '">' + cost + '</button></div>';
    }).join('');
    return '<div class="win daily"><div><h3>일일 보상</h3><div class="mut">매일 1번 무료로 받을 수 있어요.</div><div>' + ico('coin') + '300 ' + ico('ticket') + '1 ' + ico('gem') + '5</div></div><button class="btn ' + (can ? 'red' : 'dim') + '" data-act="daily">' + (can ? '받기!' : '내일 다시') + '</button></div>' +
      '<div class="shopgrid">' + items + '</div><div class="win mut">' + ico('gem') + ' 보석은 스테이지 첫 클리어 / 별 획득 / 도감 보상으로 얻고, 상점 구매와 전투 중 <b>이어하기</b>(' + Game.REVIVE_COST + '보석)에 사용합니다.</div>';
  }

  /* ---------- 설정 ---------- */
  function rSettings() {
    const s = D().settings, tg = function (k, label) { return '<div class="setrow"><span>' + label + '</span><button class="btn xs ' + (s[k] ? 'on' : '') + '" data-act="sset" data-k="' + k + '">' + (s[k] ? 'ON' : 'OFF') + '</button></div>'; };
    const acct = PTD.Accounts ? '<div class="win setbox"><h3>계정</h3><div class="setrow"><span>현재 계정</span><b>' + esc(PTD.Accounts.name()) + '</b></div><div class="btnrow"><button class="btn xs" data-act="alogout">로그아웃 / 계정 전환</button><button class="btn xs" data-act="apw">비밀번호</button><button class="btn xs red" data-act="adel">계정 삭제</button></div><p class="mut">계정은 이 기기(브라우저)에만 저장돼요. 다른 기기로 옮기려면 아래 내보내기/가져오기를 사용하세요.</p></div>' : '';
    return acct + '<div class="win setbox">' + tg('sound', '효과음') + tg('music', '배경음악') +
      '<div class="setrow"><span>볼륨</span><input type="range" min="0" max="100" value="' + Math.round(s.vol * 100) + '" data-act="svol"></div>' +
      '<div class="setrow"><span>이펙트 품질</span><button class="btn xs" data-act="sq">' + (s.quality ? '높음' : '낮음 (저사양)') + '</button></div>' + tg('dmgText', '피해량 숫자 표시') +
      '<div class="setrow"><span>전체화면</span><button class="btn xs ' + (UI.isFullscreen() ? 'on' : '') + '" data-act="fs">' + (UI.isFullscreen() ? '해제' : '켜기') + '</button></div>' +
      '<div class="setrow"><span>기본 전투 배속</span><button class="btn xs" data-act="sspeed">x' + s.speed + '</button></div></div>' +
      '<div class="win setbox"><h3>저장 데이터</h3><p class="mut">데이터는 이 브라우저(LocalStorage)에 자동 저장됩니다. 기기를 바꿀 때는 내보내기/가져오기를 사용하세요.</p><div class="btnrow"><button class="btn" data-act="export">내보내기</button><button class="btn" data-act="import">가져오기</button><button class="btn red" data-act="reset">초기화</button></div></div>' +
      '<div class="win setbox mut"><b>조작법</b><br>PC: 마우스로 슬롯 선택 → 풀밭 클릭 배치 / 스페이스 일시정지 / 숫자키 1~6 슬롯 선택 / ESC 취소<br>모바일: 슬롯 터치 → 칸 터치로 배치, 포켓몬을 터치하면 강화·판매<br><br>통계: 전투 ' + D().stats.battles + '회 · 승리 ' + D().stats.wins + '회 · 처치 ' + fmt(D().stats.kills) + '마리<br>이 게임은 비공식 팬 게임이며 비영리 개인 프로젝트입니다.</div>';
  }

  /* ---------- 이벤트 핸들러 ---------- */
  const H = UI.handlers;
  H.go = function (el) { UI.go(el.dataset.to); };
  H.back = function () { Sound.play('back'); UI.go(UI.cur === 'gacha' || true ? 'title' : 'title'); };
  H.mclose = function () { UI.closeModal(); };
  H.myes = function (el) { const m = el.closest('.modal-back'); const fn = m && m._yes; UI.closeModal(); if (fn) fn(); };
  H.locked = function () { UI.toast('조건을 먼저 달성하세요. (이전 스테이지 클리어 / 리그는 배지 8개)', true); };
  H.stage = function (el) {
    const id = Number(el.dataset.id);
    if (id === PTD.INF_ID) { teamModal(id); return; }
    const pk = PTD.REGIONS[PTD.stageById(id).region].prologue;
    PTD.Story.auto(pk, function () { PTD.Story.auto('s' + id + 'pre', function () { teamModal(id); }); });
  };
  H.pool = poolModal;
  H.raidlock = function (el) { const r = PTD.raidById(Number(el.dataset.id)), g = r && PTD.STAGES[r.requireStage - 1], rt = r && PTD.routeById(PTD.ROUTE_BASE + r.requireStage); UI.toast('열려면 ' + (rt ? rt.name + '(스토리) 또는 ' : '') + (g ? g.name : '') + ' 클리어가 필요해요.', true); };
  H.raidgo = function (el) {
    const raid = PTD.raidById(Number(el.dataset.id)), left = Game.raidLeft();
    UI.confirm(raid.name + '에 도전할까요? ' + (left > 0 ? '(오늘 무료 입장 ' + left + '회 남음)' : '(무료 입장 소진 - 보석 ' + PTD.RAID_EXTRA_GEMS + ' 사용)'), function () { UI.startRaid(raid.id); }, { yes: '입장' });
  };
  H.fs = function () { UI.toggleFullscreen(); };
  H.mtab = function (el) { UI.mode = el.dataset.m; UI.refresh(); };
  H.rtab = function (el) { UI.region = el.dataset.r; UI.refresh(); };
  H.replay = function (el) { const keep = el.dataset.keep; if (keep) UI.closeModal(); PTD.Story.play(el.dataset.k, function () { if (keep) teamModal(UI.teamStage); }); };
  H.bclaim = function (el) {
    const r = Game.claimBadgeEvent(el.dataset.k); if (!r.ok) { UI.toast(r.reason, true); return; }
    Sound.play('win'); UI.toast('배지 이벤트 보상을 받았습니다!'); UI.refresh();
  };
  H.tpick = function (el) {
    const id = el.dataset.id, i = UI.teamSel.indexOf(id);
    if (i >= 0) { if (UI.teamSel.length <= 1) { UI.toast('최소 1마리는 편성해야 합니다.', true); return; } UI.teamSel.splice(i, 1); }
    else { if (UI.teamSel.length >= C.MAX_TEAM) { UI.toast('편성은 최대 ' + C.MAX_TEAM + '마리입니다.', true); return; } UI.teamSel.push(id); }
    renderTeamBox();
  };
  H.tstart = function () { if (!UI.teamSel.length) { UI.toast('포켓몬을 선택하세요.', true); return; } D().team = UI.teamSel.slice(); Save.commit(true); const id = UI.teamStage; UI.closeAll(); UI.startBattle(id); };
  H.msel = function (el) { UI.mng.sel = el.dataset.id; UI.refresh(); };
  H.msort = function (el) { UI.mng.sort = el.dataset.s; UI.refresh(); };
  H.mnone = function () { };
  H.mcandy = function (el) { const r = Game.useCandy(el.dataset.id, Number(el.dataset.n)); if (!r.ok) { UI.toast(r.reason, true); return; } Sound.play('levelup'); UI.toast('이상한사탕 ' + r.used + '개 사용' + (r.to > r.from ? ' · Lv.' + r.from + ' → ' + r.to : '')); UI.refresh(); };
  H.mlevel = function (el) { const r = Game.levelUp(el.dataset.id); if (!r.ok) { UI.toast(r.reason, true); return; } Sound.play('levelup'); UI.refresh(); };
  H.mstar = function (el) { const r = Game.starUp(el.dataset.id); if (!r.ok) { UI.toast(r.reason, true); return; } Sound.play('upgrade'); UI.toast('각성 성공! ★' + r.star); UI.refresh(); };
  H.mevolve = function (el) { const id = el.dataset.id, r = Game.evolve(id, el.dataset.to); if (!r.ok) { UI.toast(r.reason, true); return; } UI.mng.sel = r.to; UI.refresh(); UI.evolveAnim(id, r.to); if (r.merged) UI.toast('이미 가진 ' + SP[r.to].name + '와 합쳐져 조각 +1!'); };
  H.mteam = function (el) { const r = Game.toggleTeam(el.dataset.id); if (!r.ok) { UI.toast(r.reason, true); return; } UI.refresh(); };
  H.pull = function (el) {
    const n = Number(el.dataset.n); if (el.dataset.again) UI.closeModal();
    const res = Game.pull(n); if (!res) { UI.toast('뽑기권이 부족합니다. 상점에서 구할 수 있어요.', true); return; }
    UI.refresh(); UI.playGacha(res);
  };
  H.gnext = function () { const m = UI.gachaM; if (!m || !m.parentNode) return; const i = (m._i || 0) + 1; if (i >= m._n) { if (m._n > 1) m._summary(); else { UI.closeModal(); UI.refresh(); } } else m._reveal(i); };
  H.gaskip = function () { const m = UI.gachaM; if (!m || !m.parentNode) return; m._skipped = true; if (m._n > 1) m._summary(); else m._reveal(0); };
  H.gskip = function () { const m = UI.gachaM; if (m && m.parentNode) m._summary(); };
  H.gclose = function () { UI.closeModal(); UI.refresh(); };
  H.dtab = function (el) { UI.dexTab = el.dataset.t; UI.refresh(); };
  H.dinfo = function (el) { dexInfo(el.dataset.id); };
  H.dreward = function (el) { const r = Game.dexReward(Number(el.dataset.i)); if (!r.ok) { UI.toast(r.reason || '받을 수 없습니다.', true); return; } Sound.play('levelup'); UI.toast('도감 보상을 받았습니다!'); UI.refresh(); };
  H.buy = function (el) { const r = Game.buy(el.dataset.id); if (!r.ok) { UI.toast(r.reason, true); return; } Sound.play('coin'); UI.toast(r.item.name + ' 구매 완료!'); UI.refresh(); };
  H.daily = function () { const r = Game.claimDaily(); if (!r.ok) { UI.toast(r.reason, true); return; } Sound.play('levelup'); UI.toast('일일 보상 획득! 코인 300 · 뽑기권 1 · 보석 5'); UI.refresh(); };
  H.sset = function (el) { const s = D().settings, k = el.dataset.k; s[k] = !s[k]; Save.commit(); Sound.config(s); if (k === 'music' && s.music) Sound.music(UI.musicName || 'menu'); UI.refresh(); };
  H.svol = function () { };
  H.sq = function () { const s = D().settings; s.quality = s.quality ? 0 : 1; Save.commit(); UI.refresh(); };
  H.sspeed = function () { const s = D().settings; s.speed = s.speed % 3 + 1; Save.commit(); UI.refresh(); };
  H.export = function () {
    const str = Save.exportStr(); UI.modal('<h3>데이터 내보내기</h3><p class="mut">아래 문자열을 복사해 보관하세요.</p><textarea id="expTa" readonly rows="6">' + esc(str) + '</textarea><div class="btnrow"><button class="btn" data-act="mclose">닫기</button><button class="btn red" data-act="copyexp">복사</button></div>', 'small');
  };
  H.copyexp = function () {
    const ta = $('#expTa'); if (!ta) return; ta.select();
    try { if (navigator.clipboard) navigator.clipboard.writeText(ta.value); else doc.execCommand('copy'); UI.toast('복사했습니다.'); } catch (e) { UI.toast('직접 선택해서 복사하세요.', true); }
  };
  H.import = function () { UI.modal('<h3>데이터 가져오기</h3><p class="mut">내보낸 문자열을 붙여넣으세요. 현재 데이터는 덮어씌워집니다.</p><textarea id="impTa" rows="6"></textarea><div class="btnrow"><button class="btn" data-act="mclose">취소</button><button class="btn red" data-act="doimport">가져오기</button></div>', 'small'); };
  H.doimport = function () { const ta = $('#impTa'); if (!ta) return; if (Save.importStr(ta.value)) { Sound.config(D().settings); UI.closeAll(); UI.toast('데이터를 불러왔습니다.'); UI.refresh(); } else UI.toast('올바르지 않은 데이터입니다.', true); };
  H.reset = function () { UI.confirm('모든 진행 데이터가 삭제됩니다. 정말 초기화할까요?', function () { UI.confirm('되돌릴 수 없습니다. 마지막 확인입니다.', function () { Save.reset(); Sound.config(D().settings); UI.toast('초기화했습니다.'); UI.go('title'); }, { yes: '초기화', title: '최종 확인' }); }, { yes: '다음', title: '데이터 초기화' }); };

  UI.init = function () {
    doc.addEventListener('click', function (e) {
      const el = e.target.closest ? e.target.closest('[data-act]') : null; if (!el || el.disabled) return;
      const fn = UI.handlers[el.dataset.act]; if (!fn) return;
      Sound.unlock(); if (el.dataset.act !== 'pull') Sound.play('click');
      try { fn(el, e); } catch (err) { if (g.console) console.error(err); if (g.PTD_DEBUG) g.PTD_DEBUG(err); UI.toast('오류가 발생했습니다: ' + (err && err.message ? String(err.message).slice(0, 60) : '') + ' (새로고침 후 다시 시도)', true); }
    });
    doc.addEventListener('input', function (e) {
      const el = e.target; if (el && el.dataset && el.dataset.act === 'svol') { const s = D().settings; s.vol = Number(el.value) / 100; Sound.config(s); Save.commit(); }
    });
    Save.onChange(function () { $$('.res').forEach(function (el) { el.innerHTML = UI.resHtml(); }); });
    UI.renderTitle();
    doc.addEventListener('keydown', function (e) {
      if (UI.cur !== 'title') return; const items = $$('#mainMenu .menu-item'); if (!items.length) return; let i = items.indexOf(doc.activeElement);
      if (e.key === 'ArrowDown') { items[(i + 1) % items.length].focus(); e.preventDefault(); } else if (e.key === 'ArrowUp') { items[(i - 1 + items.length) % items.length].focus(); e.preventDefault(); }
    });
  };
})(window);
