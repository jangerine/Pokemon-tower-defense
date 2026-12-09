/* ============================================================
   raid.js - 속성별 레이드 (진화 재료 "속성 결정" 획득용)
   속성(17종) × 난이도(초급/중급/상급) 레이드를 데이터로 생성합니다.
   레이드는 일반 스테이지와 같은 전투 엔진을 쓰고, 보상으로 코인 대신 속성 결정을 줍니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, EN = PTD.ENEMIES, SP = PTD.SPECIES;

  PTD.RAID_DAILY = 5;          // 하루 무료 입장 횟수
  PTD.RAID_EXTRA_GEMS = 10;    // 추가 입장 비용 (보석)
  PTD.RAID_ID_BASE = 1000;

  // 난이도: 필요 스테이지 / 웨이브 / 적 체력 배율 / 보스 체력 / 보상 결정 수
  PTD.RAID_TIERS = [
    { name: '초급', req: 1, waves: 8,  hpScale: 1.4, boss: 2200,  def: 5,  lives: 15, coins: 350, mat: 4 },
    { name: '중급', req: 5, waves: 10, hpScale: 2.5, boss: 5000,  def: 10, lives: 15, coins: 650, mat: 8 },
    { name: '상급', req: 8, waves: 12, hpScale: 10,  boss: 38000, def: 20, lives: 12, coins: 950, mat: 14 }
  ];
  // 속성별 레이드 보스(스프라이트), 지도 테마
  const BOSS = { normal: 'snorlax', fire: 'charizard', water: 'blastoise', grass: 'venusaur', electric: 'zapdos', ice: 'articuno', fighting: 'machamp',
    poison: 'nidoking', ground: 'rhydon', flying: 'pidgeot', psychic: 'alakazam', bug: 'scizor', rock: 'golem', ghost: 'gengar', dragon: 'dragonite', dark: 'tyranitar', steel: 'steelix' };
  const THEME = { normal: 'grass', fire: 'volcano', water: 'beach', grass: 'grass', electric: 'city', ice: 'snow', fighting: 'rock', poison: 'haunted', ground: 'earth',
    flying: 'grass', psychic: 'psychic', bug: 'grass', rock: 'rock', ghost: 'haunted', dragon: 'volcano', dark: 'cave', steel: 'city' };
  const PATHS = [
    [[-1, 1], [11, 1], [11, 4], [2, 4], [2, 7], [12, 7]],
    [[-1, 7], [4, 7], [4, 2], [9, 2], [9, 6], [13, 6], [13, 9]],
    [[-1, 4], [2, 4], [2, 1], [6, 1], [6, 7], [10, 7], [10, 2], [14, 2]]
  ];
  const FALL = { n: ['rattata', 'sentret'], f: ['pidgey', 'zubat'], t: ['geodude', 'onix'] };

  PTD.MAT_TYPES = Object.keys(PTD.TYPES);
  PTD.RAIDS = [];
  PTD.MAT_TYPES.forEach(function (type, ti) {
    const boss = BOSS[type] && SP[BOSS[type]] ? BOSS[type] : 'snorlax';
    const cand = Object.keys(EN).filter(function (k) { return EN[k].kind !== 'boss' && EN[k].types.indexOf(type) >= 0; });
    const pool = {
      n: cand.filter(function (k) { return EN[k].kind === 'normal'; }), f: cand.filter(function (k) { return EN[k].kind === 'fast'; }), t: cand.filter(function (k) { return EN[k].kind === 'tank'; })
    };
    ['n', 'f', 't'].forEach(function (q) { if (!pool[q].length) pool[q] = FALL[q].slice(); });
    PTD.RAID_TIERS.forEach(function (T, k) {
      const bid = 'raid_' + type + '_' + (k + 1);
      EN[bid] = { name: SP[boss].name, types: [type], hp: T.boss, speed: 34 + k * 2, def: T.def, atk: 14 + k * 4, reward: 400 * (k + 1), kind: 'boss', sprite: boss, scale: 1.5 };
      PTD.RAIDS.push({
        id: PTD.RAID_ID_BASE + ti * 10 + k + 1, raid: true, region: 'raid', type: type, tier: k, requireStage: T.req,
        name: PTD.TYPES[type].n + ' 레이드 ' + T.name, gym: '', leader: '', ace: SP[boss].name, theme: THEME[type] || 'grass',
        waves: T.waves, lives: T.lives, coins: T.coins, hpScale: T.hpScale, pool: pool, boss: bid, path: PATHS[(ti + k) % PATHS.length],
        reward: { mat: T.mat }
      });
    });
  });
  PTD.raidById = function (id) { return PTD.RAIDS.filter(function (r) { return r.id === id; })[0] || null; };
  /** 스테이지/레이드 공통 조회 */
  PTD.stageById = function (id) { return id >= PTD.RAID_ID_BASE ? PTD.raidById(id) : (id >= 200 && PTD.routeById ? PTD.routeById(id) : PTD.STAGES[id - 1]); };

  /** 진화 필요 재료: 코인 + 중복 조각 + 목표 포켓몬 속성의 결정 */
  PTD.evoReq = function (id, to) {
    const s = SP[id], t = SP[to]; if (!s || !t) return null;
    const c = s.evolveCost || 0, lvl = c <= 900 ? 0 : c <= 2000 ? 1 : 2;
    return { coins: c, shards: [2, 3, 4][lvl], mat: [4, 8, 12][lvl], matType: t.type };
  };
})(typeof window !== 'undefined' ? window : globalThis);
