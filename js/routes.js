/* ============================================================
   routes.js - 마을과 마을을 잇는 "도로" 스토리 스테이지
   각 체육관(마을) 앞에 도로 스테이지가 하나씩 있고, 도로를 클리어해야 마을에 도착합니다.
   id: 200 + (체육관 id)  /  배지는 없고 코인·보석·뽑기권만 줍니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, EN = PTD.ENEMIES, T = PTD.STORY;
  const ROUTE_BASE = PTD.ROUTE_BASE = 200;
  const PATHS = [
    [[-1, 4], [3, 4], [3, 1], [8, 1], [8, 7], [12, 7], [12, 3], [14, 3]],
    [[-1, 7], [5, 7], [5, 2], [10, 2], [10, 6], [14, 6]],
    [[-1, 2], [6, 2], [6, 6], [2, 6], [2, 8], [13, 8]],
    [[3, -1], [3, 5], [9, 5], [9, 1], [13, 1], [13, 9]]
  ];
  const THEMES = {
    kanto: ['grass', 'grass', 'rock', 'beach', 'grass', 'city', 'rock', 'volcano', 'rock'],
    johto: ['grass', 'beach', 'grass', 'haunted', 'rock', 'city', 'snow', 'beach', 'snow']
  };
  const NAMES = { kanto: ['1번도로', '2번도로', '3번도로', '4번도로', '5번도로', '6번도로', '7번도로', '8번도로', '챔피언로드'], johto: ['29번도로', '30번도로', '31번도로', '32번도로', '33번도로', '34번도로', '35번도로', '36번도로', '리그로드'] };
  const FLAVOR = [
    ['풀숲이 바스락거린다. 신호에 홀린 야생 포켓몬들이 길을 가득 메웠다.', '이 길을 지나야 다음 마을에 닿을 수 있다.'],
    ['길가의 포켓몬들이 일제히 같은 방향을 바라보고 있다. 보랏빛 신호의 영향이다.', '포켓몬들을 헤치고 앞으로 나아가자!'],
    ['바위투성이 오솔길. 어디선가 낮게 울리는 신호음이 점점 커진다.', '여기서 물러설 수는 없다.'],
    ['바람에 소금기가 섞여 있다. 그 사이로 야생 포켓몬의 울음소리가 뒤엉킨다.', '마을은 코앞이다. 조금만 더 힘내자!']
  ];

  function build(region) {
    const gyms = PTD.STAGES.filter(function (s) { return s.region === region; });
    return gyms.map(function (gs, i) {
      const id = ROUTE_BASE + gs.id, tank = gs.pool.t[gs.pool.t.length - 1], src = EN[tank] || EN[gs.pool.n[0]], gb = EN[gs.boss];
      const bid = 'boss_route_' + gs.id;
      EN[bid] = { name: src.name, types: src.types.slice(), hp: Math.round(gb.hp * 0.32), speed: 30, def: Math.round((gb.def || 0) * 0.6), atk: gb.atk || 6, reward: 120, kind: 'boss', sprite: src.sprite, scale: 1.4 };
      const st = {
        id: id, route: true, region: region, gymId: gs.id, name: NAMES[region][i] || ('도로 ' + (i + 1)), gym: gs.gym, leader: '', ace: src.name, league: false,
        theme: THEMES[region][i] || 'grass', waves: Math.max(8, gs.waves - 3), lives: 20, coins: Math.round(gs.coins * 0.85), hpScale: Math.round(gs.hpScale * 55) / 100 || 0.6,
        pool: gs.pool, boss: bid, path: PATHS[i % PATHS.length],
        reward: { coins: Math.round(gs.reward.coins * 0.4), gems: 10, tickets: 2 }, repeat: { coins: Math.round(gs.repeat.coins * 0.5), tickets: 1 }
      };
      const f = FLAVOR[i % FLAVOR.length];
      T['s' + id + 'pre'] = [['', null, st.name + '. ' + f[0]], ['', null, f[1]], ['나', 'h_player', gs.gym + '까지 얼마 남지 않았어. 가자!']];
      T['s' + id + 'post'] = [['', null, '야생 포켓몬들의 눈에서 보랏빛 기운이 걷혔다.'], ['', null, '길 끝으로 ' + gs.gym + '의 불빛이 보인다.']];
      return st;
    });
  }
  PTD.ROUTES = build('kanto').concat(build('johto'));
  PTD.routeById = function (id) { return PTD.ROUTES.filter(function (r) { return r.id === id; })[0] || null; };
  PTD.stageById = function (id) {
    if (id >= PTD.RAID_ID_BASE) return PTD.raidById(id);
    if (id >= ROUTE_BASE) return PTD.routeById(id);
    return PTD.STAGES[id - 1];
  };
  /** 진행 순서: 도로 → 체육관 → 도로 → 체육관 … */
  PTD.STAGE_ORDER = [];
  ['kanto', 'johto'].forEach(function (reg) {
    PTD.STAGES.filter(function (s) { return s.region === reg; }).forEach(function (gs) { PTD.STAGE_ORDER.push(PTD.routeById(ROUTE_BASE + gs.id), gs); });
  });
  PTD.stageIndex = function (id) { for (let i = 0; i < PTD.STAGE_ORDER.length; i++) if (PTD.STAGE_ORDER[i].id === id) return i; return -1; };
  PTD.nextOf = function (id) { const i = PTD.stageIndex(id); return i >= 0 ? PTD.STAGE_ORDER[i + 1] || null : null; };
  PTD.prevOf = function (id) { const i = PTD.stageIndex(id); return i > 0 ? PTD.STAGE_ORDER[i - 1] : null; };
  PTD.routePrev = function (id) { const i = PTD.ROUTES.indexOf(PTD.routeById(id)); return i > 0 ? PTD.ROUTES[i - 1] : null; };
  PTD.nextOf = function (id) {
    if (id >= ROUTE_BASE) { const i = PTD.ROUTES.indexOf(PTD.routeById(id)); return PTD.ROUTES[i + 1] || null; }
    return PTD.STAGES[id] || null;
  };
  PTD.stagesOf = function (region) { return PTD.STAGE_ORDER.filter(function (s) { return s.region === region; }); };
})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   무한모드 - 끝없이 이어지는 웨이브. 도달한 웨이브에 따라 보석·이상한사탕 보상
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, EN = PTD.ENEMIES;
  const byHp = function (kind) { return Object.keys(EN).filter(function (k) { return EN[k].kind === kind; }).sort(function (a, b) { return EN[a].hp - EN[b].hp; }); };
  let pools = null, bosses = null;
  function init() {
    if (pools) return;
    pools = { n: byHp('normal'), f: byHp('fast'), t: byHp('tank') };
    bosses = PTD.STAGES.map(function (s) { return s.boss; }).filter(function (b) { return EN[b]; }).sort(function (a, b) { return EN[a].hp - EN[b].hp; });
  }
  PTD.INF_ID = 900;
  PTD.INFINITE = {
    id: 900, infinite: true, region: 'kanto', name: '무한의 탑', gym: '', leader: '', ace: '???', league: false, theme: 'league',
    waves: 9999, lives: 20, coins: 420, hpScale: 1, pool: { n: ['rattata'], f: ['pidgey'], t: ['geodude'] }, boss: 'boss_onix',
    path: [[-1, 4], [3, 4], [3, 1], [8, 1], [8, 7], [12, 7], [12, 3], [14, 3]], reward: { coins: 0, gems: 0, tickets: 0 }, repeat: { coins: 0, tickets: 0 }
  };
  PTD.genInfWave = function (w) {
    init(); const k = w - 1, out = { w: w, groups: [], hpMul: 1 + 0.25 * k + 0.02 * k * k, boss: false };
    const lvl = Math.floor(k / 6), pick = function (arr, i) { const m = Math.min(arr.length, lvl + 3); return arr[(i + lvl) % m]; };
    const base = 6 + Math.floor(w * 1.2);
    out.groups.push({ e: pick(pools.n, w), n: Math.min(45, Math.ceil(base * 0.7)), gap: Math.max(0.35, 0.9 - w * 0.01), delay: 0 });
    if (w >= 2 && w % 2 === 0 && pools.f.length) out.groups.push({ e: pick(pools.f, w >> 1), n: Math.min(30, Math.ceil(base * 0.5)), gap: 0.5, delay: 2 });
    if (((w >= 3 && w % 3 === 0) || (w >= 6 && w % 2 === 1)) && pools.t.length) out.groups.push({ e: pick(pools.t, w), n: Math.min(14, Math.max(2, Math.floor(w / 2.5))), gap: 1.6, delay: 3 });
    if (w % 10 === 0) { out.boss = true; out.bossMul = 0.6 + 0.06 * (w / 10); out.groups.push({ e: bosses[Math.min(bosses.length - 1, w / 10 - 1)], n: 1, gap: 0, delay: 6 }); }
    return out;
  };
  const prevRoute = PTD.routeById;
  PTD.routeById = function (id) { return id === 900 ? PTD.INFINITE : prevRoute(id); };
})(typeof window !== 'undefined' ? window : globalThis);
