/* ============================================================
   save.js - LocalStorage 저장/불러오기 (예외 처리 포함)
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, C = PTD.CFG;
  let memStore = null;          // localStorage 사용 불가 시 메모리 저장소
  let timer = null;
  const listeners = [];

  function defaults() {
    return {
      v: 1, coins: 300, tickets: 5, gems: 30, candy: 0, inf: { best: 0 }, quest: null,
      owned: {
        charmander: { lv: 1, dupes: 0, star: 0 },
        squirtle: { lv: 1, dupes: 0, star: 0 },
        bulbasaur: { lv: 1, dupes: 0, star: 0 }
      },
      team: ['charmander', 'squirtle', 'bulbasaur'],
      dex: { charmander: 'own', squirtle: 'own', bulbasaur: 'own' },
      stages: {}, badges: {}, badgeClaimed: {}, story: { seen: {} }, mats: {}, raid: { day: '', used: 0 }, pity: 0, pulls: 0, dexClaimed: {}, daily: '',
      settings: { sound: true, music: true, vol: 0.6, quality: 1, dmgText: true, speed: 1 },
      stats: { battles: 0, wins: 0, kills: 0 }
    };
  }
  const num = function (v, d, min, max) {
    v = Number(v); if (!isFinite(v)) return d; return Math.min(max === undefined ? 1e12 : max, Math.max(min === undefined ? 0 : min, v));
  };

  /** 저장 데이터 검증 + 기본값 병합 (손상/구버전 데이터 방어) */
  function sanitize(raw) {
    const d = defaults();
    if (!raw || typeof raw !== 'object') return d;
    const out = defaults();
    out.coins = Math.floor(num(raw.coins, d.coins)); out.tickets = Math.floor(num(raw.tickets, d.tickets)); out.gems = Math.floor(num(raw.gems, d.gems));
    out.quest = null;
    if (raw.quest && typeof raw.quest === 'object' && Array.isArray(raw.quest.daily) && Array.isArray(raw.quest.weekly)) {
      const cl = function (x) { return x && typeof x === 'object' && typeof x.kind === 'string' && x.reward ? { id: String(x.id), kind: x.kind, n: Math.max(1, Math.floor(num(x.n, 1))), p: Math.floor(num(x.p, 0)), claimed: !!x.claimed, args: x.args && typeof x.args === 'object' ? x.args : {},
        reward: { coins: Math.floor(num(x.reward.coins, 0)), gems: Math.floor(num(x.reward.gems, 0)), tickets: Math.floor(num(x.reward.tickets, 0)), candy: Math.floor(num(x.reward.candy, 0)) } } : null; };
      out.quest = { day: String(raw.quest.day || ''), week: String(raw.quest.week || ''), daily: raw.quest.daily.map(cl).filter(Boolean), weekly: raw.quest.weekly.map(cl).filter(Boolean), dBonus: !!raw.quest.dBonus, wBonus: !!raw.quest.wBonus };
    }
    out.candy = Math.floor(num(raw.candy, 0)); out.inf = { best: Math.floor(num(raw.inf && raw.inf.best, 0, 0, 100000)) };
    out.owned = {};
    if (raw.owned && typeof raw.owned === 'object') {
      Object.keys(raw.owned).forEach(function (id) {
        const sp = PTD.SPECIES[id]; const o = raw.owned[id]; if (!sp || !o) return;
        const maxLv = sp.evolveTo ? sp.evolveLv : C.MAX_LV;
        out.owned[id] = { lv: Math.floor(num(o.lv, 1, sp.lvBase, maxLv)), dupes: Math.floor(num(o.dupes, 0)), star: Math.floor(num(o.star, 0, 0, C.MAX_STAR)), exp: Math.floor(num(o.exp, 0, 0, 1e6)) };
      });
    }
    if (!Object.keys(out.owned).length) out.owned = d.owned;
    out.team = (Array.isArray(raw.team) ? raw.team : []).filter(function (id, i, a) { return out.owned[id] && a.indexOf(id) === i; }).slice(0, C.MAX_TEAM);
    if (!out.team.length) out.team = Object.keys(out.owned).slice(0, 3);
    out.dex = {};
    if (raw.dex && typeof raw.dex === 'object') Object.keys(raw.dex).forEach(function (id) { if (raw.dex[id] === 'own' || raw.dex[id] === 'seen') out.dex[id] = raw.dex[id]; });
    Object.keys(out.owned).forEach(function (id) { out.dex[id] = 'own'; });
    out.stages = {};
    if (raw.stages && typeof raw.stages === 'object') Object.keys(raw.stages).forEach(function (k) {
      const s = raw.stages[k]; if (s && typeof s === 'object') out.stages[k] = { cleared: !!s.cleared, stars: Math.floor(num(s.stars, 0, 0, 3)) };
    });
    out.badges = {};
    if (raw.badges && typeof raw.badges === 'object') Object.keys(raw.badges).forEach(function (k) { if (raw.badges[k] && PTD.STAGES[Number(k) - 1]) out.badges[k] = true; });
    Object.keys(out.stages).forEach(function (k) { if (out.stages[k].cleared && PTD.STAGES[Number(k) - 1]) out.badges[k] = true; });
    out.badgeClaimed = {};
    if (raw.badgeClaimed && typeof raw.badgeClaimed === 'object') Object.keys(raw.badgeClaimed).forEach(function (k) { if (raw.badgeClaimed[k]) out.badgeClaimed[k] = true; });
    out.story = { seen: {} };
    if (raw.story && raw.story.seen && typeof raw.story.seen === 'object') Object.keys(raw.story.seen).forEach(function (k) { if (raw.story.seen[k]) out.story.seen[String(k).slice(0, 24)] = true; });
    out.mats = {};
    if (raw.mats && typeof raw.mats === 'object') Object.keys(raw.mats).forEach(function (k) { if (PTD.TYPES[k]) out.mats[k] = Math.max(0, Math.min(99999, Math.floor(num(raw.mats[k], 0)))); });
    const rd = raw.raid || {}; out.raid = { day: typeof rd.day === 'string' ? rd.day.slice(0, 12) : '', used: Math.max(0, Math.min(99, Math.floor(num(rd.used, 0)))) };
    out.pity = Math.floor(num(raw.pity, 0)); out.pulls = Math.floor(num(raw.pulls, 0));
    out.dexClaimed = (raw.dexClaimed && typeof raw.dexClaimed === 'object') ? raw.dexClaimed : {};
    out.daily = typeof raw.daily === 'string' ? raw.daily : '';
    const s = raw.settings || {};
    out.settings = { sound: s.sound !== false, music: s.music !== false, vol: num(s.vol, 0.6, 0, 1), quality: s.quality === 0 ? 0 : 1, dmgText: s.dmgText !== false, speed: [1, 2, 3].indexOf(s.speed) >= 0 ? s.speed : 1 };
    const st = raw.stats || {};
    out.stats = { battles: Math.floor(num(st.battles, 0)), wins: Math.floor(num(st.wins, 0)), kills: Math.floor(num(st.kills, 0)) };
    return out;
  }

  function readRaw() {
    try { const s = g.localStorage.getItem(C.SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return memStore ? JSON.parse(memStore) : null; }
  }
  function writeRaw(str) {
    try { g.localStorage.setItem(C.SAVE_KEY, str); } catch (e) { memStore = str; }
  }

  const Save = PTD.Save = {
    data: defaults(),
    load: function () {
      let raw = null; try { raw = readRaw(); } catch (e) { raw = null; }
      Save.data = sanitize(raw); Save.commit(true); return Save.data;
    },
    commit: function (now) {
      Save.emit();
      const run = function () { timer = null; try { writeRaw(JSON.stringify(Save.data)); } catch (e) { /* 저장 실패는 게임 진행에 영향 없음 */ } };
      if (now) { if (timer) clearTimeout(timer); run(); } else if (!timer) timer = setTimeout(run, 250);
    },
    reset: function () { Save.data = defaults(); Save.commit(true); },
    exportStr: function () { try { return btoa(unescape(encodeURIComponent(JSON.stringify(Save.data)))); } catch (e) { return ''; } },
    importStr: function (str) {
      try {
        const raw = JSON.parse(decodeURIComponent(escape(atob(String(str).trim()))));
        if (!raw || typeof raw !== 'object' || !raw.owned) return false;
        Save.data = sanitize(raw); Save.commit(true); return true;
      } catch (e) { return false; }
    },
    onChange: function (fn) { listeners.push(fn); },
    emit: function () { listeners.forEach(function (fn) { try { fn(Save.data); } catch (e) { /* ignore */ } }); },
    flush: function () { if (timer) { clearTimeout(timer); timer = null; } try { writeRaw(JSON.stringify(Save.data)); } catch (e) { /* ignore */ } }
  };
  g.addEventListener && g.addEventListener('beforeunload', function () { Save.flush(); });
  g.addEventListener && g.addEventListener('pagehide', function () { Save.flush(); });
})(typeof window !== 'undefined' ? window : globalThis);
