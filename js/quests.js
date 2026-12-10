/* ============================================================
   quests.js - 일일 / 주간 퀘스트
   - 접속 시 날짜(일일: 자정, 주간: 월요일)가 바뀌면 새 퀘스트를 뽑습니다.
   - 진행도는 게임 함수를 감싸서(래핑) 자동으로 올라갑니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, Game = PTD.Game, SP = PTD.SPECIES, S = function () { return PTD.Save.data; };
  const rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  const TN = function (t) { return PTD.TYPES[t] ? PTD.TYPES[t].n : t; };

  Game.weekKey = function () { const t = new Date(); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); };

  /* ---- 퀘스트 템플릿 ---- */
  function ownedList() { return Object.keys(S().owned).filter(function (id) { return SP[id]; }); }
  function mk(kind, n, args, reward) { return { id: kind + '_' + Math.random().toString(36).slice(2, 7), kind: kind, n: n, p: 0, claimed: false, args: args || {}, reward: reward }; }
  const josa = function (w) { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c % 28 !== 0 ? '을' : '를'; };
  function desc(q) {
    const a = q.args || {}, n = q.n;
    switch (q.kind) {
      case 'clear': {
        const where = a.scope === 'route' ? '스토리(도로)를' : a.scope === 'gym' ? '관장전을' : '스토리(도로·관장전)를';
        if (a.sid && SP[a.sid]) return SP[a.sid].name + josa(SP[a.sid].name) + ' 배치하여 ' + where + ' ' + n + '회 클리어';
        if (a.type) return TN(a.type) + ' 속성 포켓몬을 배치하여 ' + where + ' ' + n + '회 클리어';
        return where + ' ' + n + '회 클리어';
      }
      case 'kills': return '적 포켓몬 ' + n + '마리 처치';
      case 'pull': return '포켓몬 뽑기 ' + n + '회';
      case 'levelup': return '포켓몬 레벨업 ' + n + '회';
      case 'raid': return '속성 레이드 ' + n + '회 클리어';
      case 'inf': return '무한모드에서 WAVE ' + n + ' 도달';
      case 'evolve': return '포켓몬 진화 ' + n + '회';
      case 'star': return '포켓몬 각성 ' + n + '회';
    }
    return q.kind;
  }
  Game.questDesc = desc;
  function genDaily() {
    const own = ownedList(), types = own.map(function (i) { return SP[i].type; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    const R = function (c, gm, t) { return { coins: c, gems: gm || 0, tickets: t || 0 }; };
    const withMon = mk('clear', 1, { sid: rnd(own) }, R(400, 3, 0)), withType = mk('clear', 1, { type: rnd(types) }, R(300, 0, 1));
    const flex = rnd([
      mk('kills', 150, {}, R(300, 2, 0)), mk('pull', 3, {}, R(200, 3, 0)), mk('levelup', 3, {}, R(300, 0, 1)), mk('raid', 1, {}, R(400, 3, 0)), mk('clear', 1, { scope: 'gym' }, R(500, 4, 0))
    ]);
    return [mk('clear', 2, { scope: 'route' }, R(300, 0, 1)), withMon, withType, flex];
  }
  function genWeekly() {
    const own = ownedList(), types = own.map(function (i) { return SP[i].type; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    const R = function (gm, t, c) { return { coins: c || 0, gems: gm, tickets: t || 0, candy: 0 }; };
    const pool = [
      mk('clear', 4, { type: rnd(types) }, Object.assign(R(15, 2), { candy: 3 })), mk('clear', 3, { sid: rnd(own) }, Object.assign(R(15, 2), { candy: 3 })),
      mk('raid', 3, {}, Object.assign(R(20, 2), { candy: 5 })), mk('inf', 15, {}, Object.assign(R(20, 1), { candy: 5 })), mk('pull', 20, {}, Object.assign(R(10, 2), { candy: 3 })),
      mk('kills', 1000, {}, Object.assign(R(15, 1), { candy: 4 })), mk('levelup', 12, {}, Object.assign(R(10, 1), { candy: 4 })), mk('evolve', 1, {}, Object.assign(R(25, 3), { candy: 5 }))
    ];
    const out = [mk('clear', 10, {}, Object.assign(R(20, 3), { candy: 6 })), mk('clear', 3, { scope: 'gym' }, Object.assign(R(25, 2), { candy: 6 }))];
    while (out.length < 5) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out;
  }
  const DBONUS = { gems: 10, tickets: 2, candy: 3, coins: 500 }, WBONUS = { gems: 60, tickets: 5, candy: 20, coins: 3000 };
  Game.QUEST_BONUS = { daily: DBONUS, weekly: WBONUS };

  Game.questRefresh = function () {
    const d = S(); if (!d.quest) d.quest = { day: '', week: '', daily: [], weekly: [], dBonus: false, wBonus: false };
    const q = d.quest; let ch = false;
    if (q.day !== Game.today() || !q.daily.length) { q.day = Game.today(); q.daily = genDaily(); q.dBonus = false; ch = true; }
    if (q.week !== Game.weekKey() || !q.weekly.length) { q.week = Game.weekKey(); q.weekly = genWeekly(); q.wBonus = false; ch = true; }
    if (ch) PTD.Save.commit(true); return q;
  };
  function bump(kind, n, test, setMax) {
    const q = Game.questRefresh(); let ch = false;
    ['daily', 'weekly'].forEach(function (k) {
      q[k].forEach(function (x) {
        if (x.kind !== kind || x.claimed || x.p >= x.n || (test && !test(x))) return;
        x.p = Math.min(x.n, setMax ? Math.max(x.p, n) : x.p + n); ch = true;
      });
    });
    if (ch) PTD.Save.commit();
  }
  Game.questBump = bump;
  Game.questClaimable = function () {
    const q = Game.questRefresh(); let c = 0;
    ['daily', 'weekly'].forEach(function (k) { q[k].forEach(function (x) { if (x.p >= x.n && !x.claimed) c++; }); if (q[k].every(function (x) { return x.claimed; }) && !q[k === 'daily' ? 'dBonus' : 'wBonus']) c++; });
    return c;
  };
  function give(r) { const d = S(); d.coins += r.coins || 0; d.gems += r.gems || 0; d.tickets += r.tickets || 0; d.candy = (d.candy || 0) + (r.candy || 0); }
  Game.questClaim = function (kind, i) {
    const q = Game.questRefresh(), x = q[kind] && q[kind][i]; if (!x) return { ok: false, reason: '퀘스트가 없습니다.' };
    if (x.claimed) return { ok: false, reason: '이미 받았습니다.' }; if (x.p < x.n) return { ok: false, reason: '아직 달성하지 못했습니다.' };
    x.claimed = true; give(x.reward); PTD.Save.commit(true); return { ok: true, reward: x.reward };
  };
  Game.questBonus = function (kind) {
    const q = Game.questRefresh(), key = kind === 'daily' ? 'dBonus' : 'wBonus';
    if (q[key]) return { ok: false, reason: '이미 받았습니다.' }; if (!q[kind].every(function (x) { return x.claimed; })) return { ok: false, reason: '모든 퀘스트의 보상을 먼저 받으세요.' };
    q[key] = true; const b = kind === 'daily' ? DBONUS : WBONUS; give(b); PTD.Save.commit(true); return { ok: true, reward: b };
  };

  /* ---- 게임 함수 감싸기: 진행도 자동 반영 ---- */
  const wrap = function (name, fn) { const o = Game[name]; Game[name] = function () { const r = o.apply(Game, arguments); try { fn(r, arguments); } catch (e) { if (g.console) console.error(e); } return r; }; };
  wrap('finishBattle', function (r, a) {
    const stage = a[0], b = a[1]; bump('kills', b.stats.kills);
    if (!r.won) return;
    const placed = b.team.filter(function (t) { return t.placed > 0; });
    bump('clear', 1, function (x) {
      const ar = x.args || {};
      if (ar.scope === 'route' && !stage.route) return false; if (ar.scope === 'gym' && stage.route) return false;
      if (ar.sid && !placed.some(function (t) { return t.sid === ar.sid; })) return false;
      if (ar.type && !placed.some(function (t) { return SP[t.sid] && SP[t.sid].type === ar.type; })) return false;
      return true;
    });
  });
  wrap('finishRaid', function (r, a) { bump('kills', a[1].stats.kills); if (r.won) bump('raid', 1); });
  wrap('finishInfinite', function (r, a) { bump('kills', a[0].stats.kills); bump('inf', r.wave, null, true); });
  wrap('pull', function (r, a) { if (r) bump('pull', a[0]); });
  wrap('levelUp', function (r) { if (r && r.ok) bump('levelup', 1); });
  wrap('useCandy', function (r) { if (r && r.ok && r.to > r.from) bump('levelup', r.to - r.from); });
  wrap('evolve', function (r) { if (r && r.ok) bump('evolve', 1); });
  wrap('starUp', function (r) { if (r && r.ok) bump('star', 1); });
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- 퀘스트 화면 ---------- */
(function (g) {
  'use strict';
  const PTD = g.PTD, Game = PTD.Game, UI = PTD.UI, H = UI.handlers;
  const rew = function (r) { const a = []; if (r.coins) a.push(UI.ico('coin') + UI.fmt(r.coins)); if (r.gems) a.push(UI.ico('gem') + r.gems); if (r.tickets) a.push(UI.ico('ticket') + r.tickets); if (r.candy) a.push(UI.ico('candy') + r.candy); return a.join(' '); };
  function msLeft(kind) { const t = new Date(), n = new Date(t); if (kind === 'daily') { n.setHours(24, 0, 0, 0); } else { n.setDate(t.getDate() + (8 - ((t.getDay() + 6) % 7 + 1))); n.setHours(0, 0, 0, 0); } return n - t; }
  function leftTxt(kind) { const m = Math.floor(msLeft(kind) / 60000), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return (d ? d + '일 ' : '') + h + '시간 ' + (m % 60) + '분 후 초기화'; }
  function section(kind, title, list, bonusDone, bonus) {
    const all = list.every(function (x) { return x.claimed; });
    return '<div class="win quests"><h3>' + title + ' <small class="mut">' + leftTxt(kind) + '</small></h3>' + list.map(function (x, i) {
      const done = x.p >= x.n, pct = Math.min(100, Math.round(x.p / x.n * 100));
      return '<div class="qrow' + (x.claimed ? ' got' : '') + '"><div class="qdesc">' + UI.esc(Game.questDesc(x)) + '</div><div class="xpbar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="qfoot"><span class="mut">' + Math.min(x.p, x.n) + ' / ' + x.n + '</span><span class="qrew">' + rew(x.reward) + '</span>' +
        '<button class="btn xs ' + (x.claimed ? 'dim' : done ? 'red' : 'dim') + '" data-act="qclaim" data-k="' + kind + '" data-i="' + i + '">' + (x.claimed ? '완료' : done ? '보상 받기' : '진행 중') + '</button></div></div>';
    }).join('') +
      '<div class="qrow bonus"><div class="qdesc"><b>' + (kind === 'daily' ? '일일' : '주간') + ' 올클리어 보너스</b></div><div class="qfoot"><span class="qrew">' + rew(bonus) + '</span><button class="btn xs ' + (bonusDone ? 'dim' : all ? 'gold' : 'dim') + '" data-act="qbonus" data-k="' + kind + '">' + (bonusDone ? '완료' : all ? '받기' : '모두 완료 시') + '</button></div></div></div>';
  }
  UI.rQuest = function () {
    const q = Game.questRefresh(), B = Game.QUEST_BONUS;
    return '<div class="questpage">' + section('daily', '일일 퀘스트', q.daily, q.dBonus, B.daily) + section('weekly', '주간 퀘스트', q.weekly, q.wBonus, B.weekly) + '</div>';
  };
  H.qclaim = function (el) { const r = Game.questClaim(el.dataset.k, Number(el.dataset.i)); if (!r.ok) { UI.toast(r.reason, true); return; } PTD.Sound.play('win'); UI.toast('보상 획득! ' + rew(r.reward).replace(/<[^>]+>/g, '')); UI.refresh(); };
  H.qbonus = function (el) { const r = Game.questBonus(el.dataset.k); if (!r.ok) { UI.toast(r.reason, true); return; } PTD.Sound.play('win'); UI.toast('올클리어 보너스 획득!'); UI.refresh(); };
})(typeof window !== 'undefined' ? window : globalThis);
