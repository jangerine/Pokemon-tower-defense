/* ============================================================
   data.js - 게임 데이터 (포켓몬, 적, 스테이지, 설정값)
   로직/UI 코드가 아닌 "데이터"만 모아 둔 파일입니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD = g.PTD || {};

  PTD.CFG = {
    TILE: 40, COLS: 14, ROWS: 9, W: 560, H: 360,
    MAX_TEAM: 6, MAX_COPIES: 3, MAX_LV: 50, MAX_STAR: 5, MAX_TIER: 3,
    COPY_COST: [1, 1.4, 1.9],          // 같은 포켓몬 N번째 배치 비용 배율
    TIER_COST: [0.8, 1.2, 1.8],        // 전투 중 강화 비용 (포켓몬 기본 비용 배율)
    SAVE_KEY: 'ptd_save_v1',
    WAVE_GAP: 9,                       // 웨이브 사이 대기(초)
    GACHA_PITY: 80,                    // 전설 확정 천장
    COIN_CONVERT: 0.45                 // 전투 중 번 코인 -> 보유 코인 환산율
  };

  PTD.RARITY = [
    { id: 0, name: '일반',     color: '#8c8c94', rate: 60 },
    { id: 1, name: '희귀',     color: '#3b8be8', rate: 28 },
    { id: 2, name: '슈퍼 희귀', color: '#a050e0', rate: 10 },
    { id: 3, name: '전설',     color: '#f0b020', rate: 2 }
  ];

  PTD.TYPES = {
    normal:   { n: '노말',   c: '#a8a878' }, fire:    { n: '불꽃',   c: '#f08030' },
    water:    { n: '물',     c: '#6890f0' }, grass:   { n: '풀',     c: '#78c850' },
    electric: { n: '전기',   c: '#f8d030' }, ice:     { n: '얼음',   c: '#98d8d8' },
    ghost:    { n: '고스트', c: '#705898' }, psychic: { n: '에스퍼', c: '#f85888' },
    dragon:   { n: '드래곤', c: '#7038f8' }, poison:  { n: '독',     c: '#a040a0' },
    rock:     { n: '바위',   c: '#b8a038' }, flying:  { n: '비행',   c: '#a890f0' }
  };
  const SE = { fire: ['grass', 'ice'], water: ['fire', 'rock'], grass: ['water', 'rock'], electric: ['water', 'flying'],
    ice: ['grass', 'dragon', 'flying'], ghost: ['psychic', 'ghost'], psychic: ['poison'], dragon: ['dragon'],
    rock: ['fire', 'ice', 'flying'], flying: ['grass'], poison: ['grass'], normal: [] };
  const NVE = { fire: ['fire', 'water', 'rock', 'dragon'], water: ['water', 'grass', 'dragon'],
    grass: ['fire', 'grass', 'poison', 'flying', 'dragon'], electric: ['electric', 'grass', 'dragon'],
    ice: ['fire', 'water', 'ice'], normal: ['rock'], ghost: ['normal'], psychic: ['psychic'],
    poison: ['poison', 'rock', 'ghost'], rock: [], flying: ['electric', 'rock'], dragon: [] };
  /** 속성 상성 배율 (굉장함 1.5 / 별로 0.7) */
  PTD.typeMul = function (atk, defTypes) {
    let m = 1;
    for (const d of defTypes) {
      if ((SE[atk] || []).indexOf(d) >= 0) m *= 1.5;
      if ((NVE[atk] || []).indexOf(d) >= 0) m *= 0.7;
    }
    return Math.max(0.5, Math.min(2.25, m));
  };

  /* ---------------- 플레이어 포켓몬 ----------------
     base: lvBase 레벨 기준 능력치 / gr: 레벨당 성장(공격력·속도는 비율, 사거리는 칸)
     up: [기본 강화 비용, 레벨당 비용 증가율]                                  */
  const SP = PTD.SPECIES = {};
  function add(o) {
    o.fx = o.fx || {}; o.atkType = o.atkType || 'single'; o.proj = o.proj || 'normal';
    o.up = o.up || [80, 1.09]; o.lvBase = o.lvBase || 1; o.evolveCost = o.evolveCost || 0;
    o.radius = o.radius || 0; SP[o.id] = o; return o;
  }

  // --- 이상해씨 계열 (풀 / 독 지속 피해)
  add({ id: 'bulbasaur', no: 1, name: '이상해씨', type: 'grass', rarity: 0, line: 'bulbasaur', gacha: true,
    base: { atk: 6, spd: 1.0, range: 2.4 }, gr: { atk: .06, spd: .010, range: .02 }, cost: 65, up: [80, 1.09],
    proj: 'leaf', fx: { poison: { dur: 4, dps: .32, max: 5 } }, evolveTo: 'ivysaur', evolveLv: 16, evolveCost: 700,
    role: '지속 피해', traits: ['풀 속성', '독 중첩 (최대 5)', '지속 피해'],
    desc: '등의 씨앗에서 독가루를 뿌려 적을 서서히 약하게 만든다.' });
  add({ id: 'ivysaur', no: 2, name: '이상해풀', type: 'grass', rarity: 1, line: 'bulbasaur', lvBase: 16,
    base: { atk: 13, spd: 1.05, range: 2.7 }, gr: { atk: .055, spd: .010, range: .02 }, cost: 90, up: [320, 1.09],
    proj: 'leaf', fx: { poison: { dur: 4, dps: .36, max: 6 } }, evolveTo: 'venusaur', evolveLv: 32, evolveCost: 2800,
    role: '지속 피해', traits: ['풀 속성', '독 중첩 (최대 6)', '지속 피해'],
    desc: '꽃봉오리가 자라면서 독의 위력도 강해졌다.' });
  add({ id: 'venusaur', no: 3, name: '이상해꽃', type: 'grass', rarity: 2, line: 'bulbasaur', lvBase: 32,
    base: { atk: 28, spd: 1.1, range: 3.0 }, gr: { atk: .05, spd: .008, range: .02 }, cost: 130, up: [900, 1.09],
    atkType: 'splash', radius: 38, proj: 'leaf', fx: { poison: { dur: 4.5, dps: .4, max: 8 } },
    role: '범위 독 / 지속 피해', traits: ['풀 속성', '범위 독 (최대 8)', '지속 피해'],
    desc: '커다란 꽃에서 퍼지는 독 꽃가루가 주변 적을 모두 중독시킨다.' });

  // --- 파이리 계열 (불꽃 / 범위 + 화상)
  add({ id: 'charmander', no: 4, name: '파이리', type: 'fire', rarity: 0, line: 'charmander', gacha: true,
    base: { atk: 9, spd: .9, range: 2.2 }, gr: { atk: .06, spd: .008, range: .02 }, cost: 70, up: [85, 1.09],
    atkType: 'splash', radius: 40, proj: 'ember', fx: { burn: { dur: 3, dps: .28 } },
    evolveTo: 'charmeleon', evolveLv: 16, evolveCost: 700,
    role: '범위 공격 + 화상', traits: ['불꽃 속성', '화상 효과', '범위 공격'],
    desc: '꼬리의 불꽃으로 적을 태운다. 불꽃이 꺼지면 큰일 난다.' });
  add({ id: 'charmeleon', no: 5, name: '리자드', type: 'fire', rarity: 1, line: 'charmander', lvBase: 16,
    base: { atk: 20, spd: 1.0, range: 2.5 }, gr: { atk: .055, spd: .008, range: .02 }, cost: 95, up: [340, 1.09],
    atkType: 'splash', radius: 46, proj: 'ember', fx: { burn: { dur: 3, dps: .3 } },
    evolveTo: 'charizard', evolveLv: 32, evolveCost: 3000,
    role: '범위 공격 + 화상', traits: ['불꽃 속성', '강한 화상', '범위 공격'],
    desc: '성격이 거칠어져 눈앞의 적을 가차 없이 불태운다.' });
  add({ id: 'charizard', no: 6, name: '리자몽', type: 'fire', rarity: 2, line: 'charmander', lvBase: 32,
    base: { atk: 44, spd: 1.1, range: 3.0 }, gr: { atk: .05, spd: .008, range: .02 }, cost: 140, up: [950, 1.09],
    atkType: 'splash', radius: 58, proj: 'ember', fx: { burn: { dur: 3.5, dps: .36 } },
    role: '광범위 화염', traits: ['불꽃 속성', '강력한 화상', '광범위 공격'],
    desc: '하늘을 날며 뿜는 불꽃은 바위도 녹인다.' });

  // --- 꼬부기 계열 (물 / 안정적 공격 + 감속)
  add({ id: 'squirtle', no: 7, name: '꼬부기', type: 'water', rarity: 0, line: 'squirtle', gacha: true,
    base: { atk: 8, spd: 1.0, range: 2.5 }, gr: { atk: .065, spd: .010, range: .02 }, cost: 65, up: [80, 1.09],
    proj: 'bubble', fx: { slow: { f: .72, dur: 1.6 } }, evolveTo: 'wartortle', evolveLv: 16, evolveCost: 700,
    role: '안정적 공격 + 감속', traits: ['물 속성', '이동속도 감소 28%', '단일 대상'],
    desc: '등껍질에 몸을 숨기고 물대포로 적의 발을 늦춘다.' });
  add({ id: 'wartortle', no: 8, name: '어니부기', type: 'water', rarity: 1, line: 'squirtle', lvBase: 16,
    base: { atk: 17, spd: 1.05, range: 2.8 }, gr: { atk: .06, spd: .010, range: .02 }, cost: 90, up: [320, 1.09],
    proj: 'bubble', fx: { slow: { f: .62, dur: 1.8 } }, evolveTo: 'blastoise', evolveLv: 32, evolveCost: 2800,
    role: '안정적 공격 + 감속', traits: ['물 속성', '이동속도 감소 38%', '단일 대상'],
    desc: '푹신한 꼬리와 귀는 장수의 상징이다.' });
  add({ id: 'blastoise', no: 9, name: '거북왕', type: 'water', rarity: 2, line: 'squirtle', lvBase: 32,
    base: { atk: 38, spd: 1.1, range: 3.1 }, gr: { atk: .05, spd: .008, range: .02 }, cost: 135, up: [900, 1.09],
    atkType: 'splash', radius: 36, proj: 'bubble', fx: { slow: { f: .5, dur: 2 } },
    role: '강력한 감속 포격', traits: ['물 속성', '이동속도 감소 50%', '소범위 공격'],
    desc: '등의 포신에서 쏘는 고압 물대포가 적진을 뒤흔든다.' });

  // --- 구구 / 꼬렛 / 꼬마돌 (일반 등급)
  add({ id: 'rattata', no: 19, name: '꼬렛', type: 'normal', rarity: 0, line: 'rattata', gacha: true,
    base: { atk: 5, spd: 1.8, range: 1.9 }, gr: { atk: .065, spd: .012, range: .02 }, cost: 45, up: [60, 1.085],
    proj: 'normal', role: '저렴한 속공', traits: ['노말 속성', '빠른 공격 속도', '낮은 배치 비용'],
    desc: '값싸고 재빠르다. 초반 방어선의 든든한 일꾼.' });
  add({ id: 'geodude', no: 74, name: '꼬마돌', type: 'rock', rarity: 0, line: 'geodude', gacha: true,
    base: { atk: 18, spd: .55, range: 1.8 }, gr: { atk: .065, spd: .008, range: .02 }, cost: 60, up: [75, 1.09],
    atkType: 'splash', radius: 32, proj: 'rock', role: '느리지만 묵직한 일격', traits: ['바위 속성', '느린 공격', '강한 한 방 (소범위)'],
    desc: '던져진 돌덩이가 땅을 흔든다. 방어가 높은 적에게 강하다.' });
  add({ id: 'gastly', no: 92, name: '고오스', type: 'ghost', rarity: 0, line: 'gastly', gacha: true,
    base: { atk: 10, spd: .9, range: 2.3 }, gr: { atk: .06, spd: .008, range: .02 }, cost: 70, up: [85, 1.09],
    proj: 'shadow', fx: { ignoreDef: 1 }, evolveTo: 'haunter', evolveLv: 16, evolveCost: 700,
    role: '방어 무시', traits: ['고스트 속성', '방어력 무시', '단일 대상'],
    desc: '가스 덩어리 몸은 어떤 갑옷도 통과해 공격한다.' });
  add({ id: 'haunter', no: 93, name: '고우스트', type: 'ghost', rarity: 1, line: 'gastly', lvBase: 16,
    base: { atk: 22, spd: 1.0, range: 2.6 }, gr: { atk: .055, spd: .008, range: .02 }, cost: 95, up: [340, 1.09],
    proj: 'shadow', fx: { ignoreDef: 1, curse: { dur: 2.5, mul: 1.2 } }, evolveTo: 'gengar', evolveLv: 32, evolveCost: 3000,
    role: '방어 무시 + 저주', traits: ['고스트 속성', '방어력 무시', '저주 (받는 피해 +20%)'],
    desc: '핥은 상대에게 저주를 걸어 점점 약하게 만든다.' });
  add({ id: 'gengar', no: 94, name: '팬텀', type: 'ghost', rarity: 2, line: 'gastly', lvBase: 32,
    base: { atk: 46, spd: 1.1, range: 3.0 }, gr: { atk: .05, spd: .008, range: .02 }, cost: 140, up: [950, 1.09],
    atkType: 'splash', radius: 40, proj: 'shadow', fx: { ignoreDef: 1, curse: { dur: 3, mul: 1.3 } },
    role: '범위 저주 / 방어 무시', traits: ['고스트 속성', '방어력 무시', '범위 저주 (받는 피해 +30%)'],
    desc: '그림자 속에 숨어 쏘는 섀도볼과 저주가 모든 적을 덮친다.' });

  // --- 희귀 등급
  add({ id: 'pikachu', no: 25, name: '피카츄', type: 'electric', rarity: 1, line: 'pikachu', gacha: true,
    base: { atk: 7, spd: 2.0, range: 2.5 }, gr: { atk: .06, spd: .014, range: .02 }, cost: 95, up: [110, 1.09],
    proj: 'bolt', fx: { stun: { ch: .12, dur: .6 } }, evolveTo: 'raichu', evolveLv: 24, evolveCost: 1800,
    role: '빠른 단일 공격', traits: ['전기 속성', '빠른 공격 속도', '단일 대상 / 12% 마비'],
    desc: '볼의 전기 주머니로 쉴 새 없이 전기 쇼크를 날린다.' });
  add({ id: 'raichu', no: 26, name: '라이츄', type: 'electric', rarity: 2, line: 'pikachu', lvBase: 24,
    base: { atk: 20, spd: 2.0, range: 2.8 }, gr: { atk: .05, spd: .012, range: .02 }, cost: 140, up: [600, 1.09],
    atkType: 'chain', chain: 3, proj: 'bolt', fx: { stun: { ch: .15, dur: .7 } },
    role: '연쇄 번개', traits: ['전기 속성', '빠른 공격 속도', '3체 연쇄 / 15% 마비'],
    desc: '강력한 번개가 근처의 적에게 차례로 튄다.' });
  add({ id: 'eevee', no: 133, name: '이브이', type: 'normal', rarity: 1, line: 'eevee', gacha: true,
    base: { atk: 12, spd: 1.3, range: 2.4 }, gr: { atk: .06, spd: .012, range: .02 }, cost: 90, up: [105, 1.09],
    proj: 'normal', fx: { crit: { ch: .18, mul: 2 } }, evolveTo: 'flareon', evolveLv: 24, evolveCost: 1800,
    role: '균형형 + 치명타', traits: ['노말 속성', '균형 잡힌 능력', '치명타 18% (2배)'],
    desc: '불안정한 유전자 덕에 무한한 가능성을 품고 있다.' });
  add({ id: 'flareon', no: 136, name: '부스터', type: 'fire', rarity: 2, line: 'eevee', lvBase: 24,
    base: { atk: 30, spd: 1.3, range: 2.8 }, gr: { atk: .05, spd: .010, range: .02 }, cost: 130, up: [600, 1.09],
    proj: 'ember', fx: { burn: { dur: 3, dps: .4 }, crit: { ch: .15, mul: 2 } },
    role: '화상 + 치명타', traits: ['불꽃 속성', '강한 화상', '치명타 15% (2배)'],
    desc: '체온이 900도까지 오르는 불꽃 정령. 푹신한 털은 열기를 품고 있다.' });
  add({ id: 'pidgey', no: 16, name: '구구', type: 'flying', rarity: 1, line: 'pidgey', gacha: true,
    base: { atk: 7, spd: 1.5, range: 3.1 }, gr: { atk: .055, spd: .012, range: .03 }, cost: 80, up: [95, 1.09],
    proj: 'wind', role: '장거리 저격', traits: ['비행 속성', '긴 사거리', '단일 대상'],
    desc: '높은 하늘에서 날카로운 바람 칼날로 멀리 있는 적을 노린다.' });
  add({ id: 'zubat', no: 41, name: '주뱃', type: 'poison', rarity: 1, line: 'zubat', gacha: true,
    base: { atk: 5, spd: 1.6, range: 2.4 }, gr: { atk: .055, spd: .012, range: .02 }, cost: 85, up: [100, 1.09],
    proj: 'sonic', fx: { poison: { dur: 3, dps: .3, max: 3 }, coin: { ch: .2, amt: 2 } },
    role: '경제 + 독', traits: ['독 속성', '공격 시 20% 코인 획득', '독 중첩 (최대 3)'],
    desc: '어둠 속에서 흡혈하며 반짝이는 것을 물어 온다.' });
  add({ id: 'slowpoke', no: 79, name: '야돈', type: 'water', rarity: 1, line: 'slowpoke', gacha: true,
    base: { atk: 10, spd: .8, range: 2.6 }, gr: { atk: .06, spd: .008, range: .02 }, cost: 90, up: [105, 1.09],
    proj: 'bubble', fx: { slow: { f: .5, dur: 2.2 } }, role: '강력한 감속', traits: ['물 속성', '이동속도 감소 50%', '단일 대상'],
    desc: '멍하니 있지만 그 느림은 주변 모든 것에 전염된다.' });

  // --- 슈퍼 희귀
  add({ id: 'gyarados', no: 130, name: '갸라도스', type: 'water', rarity: 2, line: 'gyarados', gacha: true,
    base: { atk: 20, spd: 1.0, range: 2.6 }, gr: { atk: .06, spd: .010, range: .02 }, cost: 165, up: [450, 1.095],
    atkType: 'splash', radius: 36, proj: 'bubble', fx: { slow: { f: .75, dur: 1.5 } }, special: { every: 5, mul: 3, r: 72, name: '파괴광선' },
    role: '범위 + 5번째 파괴광선', traits: ['물 속성', '5번째 공격마다 파괴광선 (3배 / 광범위)', '이동속도 감소 25%'],
    desc: '난폭한 성질. 분노가 쌓이면 모든 것을 파괴하는 광선을 발사한다.' });
  add({ id: 'snorlax', no: 143, name: '잠만보', type: 'normal', rarity: 2, line: 'snorlax', gacha: true,
    base: { atk: 60, spd: .35, range: 2.0 }, gr: { atk: .07, spd: .004, range: .02 }, cost: 150, up: [420, 1.095],
    atkType: 'splash', radius: 40, proj: 'quake', fx: { stun: { ch: .25, dur: .9 }, lives: 3 },
    role: '느리지만 강력한 일격', traits: ['노말 속성', '매우 느린 공격 / 강력한 피해', '25% 기절', '배치 시 생명력 +3 (든든한 몸)'],
    desc: '하루 종일 먹고 잔다. 거대한 몸은 거점의 든든한 방패가 된다.' });
  add({ id: 'dragonite', no: 149, name: '망나뇽', type: 'dragon', rarity: 2, line: 'dragonite', gacha: true,
    base: { atk: 28, spd: .85, range: 2.8 }, gr: { atk: .06, spd: .010, range: .02 }, cost: 170, up: [460, 1.095],
    atkType: 'splash', radius: 48, proj: 'dragon', role: '묵직한 범위 공격', traits: ['드래곤 속성', '강한 범위 피해', '균형형 사거리'],
    desc: '바다 위를 날며 폭풍 속 조난자를 구한다는 상냥한 용.' });

  // --- 전설
  add({ id: 'mewtwo', no: 150, name: '뮤츠', type: 'psychic', rarity: 3, line: 'mewtwo', gacha: true,
    base: { atk: 45, spd: 1.0, range: 3.4 }, gr: { atk: .06, spd: .010, range: .02 }, cost: 260, up: [900, 1.1],
    atkType: 'multi', multi: 3, proj: 'psy', fx: { ignoreDef: .5 }, role: '다중 타겟 염동력', traits: ['에스퍼 속성', '3체 동시 공격', '방어력 50% 무시'],
    desc: '유전자 조작으로 탄생한 최강의 포켓몬. 염동력으로 여럿을 동시에 제압한다.' });
  add({ id: 'articuno', no: 144, name: '프리져', type: 'ice', rarity: 3, line: 'articuno', gacha: true,
    base: { atk: 25, spd: 1.1, range: 3.2 }, gr: { atk: .06, spd: .010, range: .02 }, cost: 230, up: [850, 1.1],
    atkType: 'splash', radius: 38, proj: 'ice', fx: { slow: { f: .5, dur: 2 }, stun: { ch: .2, dur: 1.2, kind: 'freeze' } },
    role: '빙결 + 감속', traits: ['얼음 속성', '이동속도 감소 50%', '20% 확률로 얼림'],
    desc: '얼어붙은 날개가 휘날릴 때마다 전장이 새하얗게 물든다.' });
  add({ id: 'zapdos', no: 145, name: '썬더', type: 'electric', rarity: 3, line: 'zapdos', gacha: true,
    base: { atk: 30, spd: 1.2, range: 3.2 }, gr: { atk: .06, spd: .010, range: .02 }, cost: 240, up: [850, 1.1],
    atkType: 'chain', chain: 5, proj: 'bolt', fx: { stun: { ch: .2, dur: .6 } },
    role: '5연쇄 번개', traits: ['전기 속성', '5체 연쇄 번개', '20% 마비'],
    desc: '번개구름 속에서 살며 하늘을 가르는 번개의 화신.' });

  /* ---------------- 적 포켓몬 ----------------
     speed: px/초 (타일 40px), def: 방어력(고정 피해 감소), atk: 도달 시 줄어드는 생명력 */
  const EN = PTD.ENEMIES = {
    rattata:  { name: '꼬렛',   types: ['normal'],           hp: 30,  speed: 44, def: 0, atk: 1, reward: 4,  kind: 'normal', sprite: 'rattata' },
    pidgey:   { name: '구구',   types: ['flying'],           hp: 22,  speed: 72, def: 0, atk: 1, reward: 5,  kind: 'fast',   sprite: 'pidgey' },
    zubat:    { name: '주뱃',   types: ['poison', 'flying'], hp: 26,  speed: 80, def: 0, atk: 1, reward: 5,  kind: 'fast',   sprite: 'zubat' },
    gastly:   { name: '고오스', types: ['ghost', 'poison'],  hp: 48,  speed: 56, def: 1, atk: 1, reward: 7,  kind: 'normal', sprite: 'gastly' },
    geodude:  { name: '꼬마돌', types: ['rock'],             hp: 85,  speed: 30, def: 4, atk: 2, reward: 8,  kind: 'tank',   sprite: 'geodude' },
    slowpoke: { name: '야돈',   types: ['water', 'psychic'], hp: 140, speed: 24, def: 2, atk: 2, reward: 10, kind: 'tank',   sprite: 'slowpoke' },
    boss_onix:     { name: '롱스톤',   types: ['rock'],           hp: 900,   speed: 26, def: 5,  atk: 6,  reward: 150,  kind: 'boss', sprite: 'onix',     scale: 1.5 },
    boss_snorlax:  { name: '잠만보',   types: ['normal'],         hp: 3200,  speed: 22, def: 8,  atk: 7,  reward: 250,  kind: 'boss', sprite: 'snorlax',  scale: 1.5 },
    boss_gyarados: { name: '갸라도스', types: ['water', 'flying'], hp: 5500,  speed: 30, def: 10, atk: 8,  reward: 400,  kind: 'boss', sprite: 'gyarados', scale: 1.5 },
    boss_gengar:   { name: '팬텀',     types: ['ghost', 'poison'], hp: 11500, speed: 34, def: 12, atk: 9,  reward: 600,  kind: 'boss', sprite: 'gengar',   scale: 1.5 },
    boss_mewtwo:   { name: '뮤츠',     types: ['psychic'],        hp: 24000, speed: 32, def: 14, atk: 12, reward: 1000, kind: 'boss', sprite: 'mewtwo',   scale: 1.5 }
  };
  const KIND_NAME = { normal: '일반', fast: '빠름', tank: '고체력', boss: '보스' };
  PTD.KIND_NAME = KIND_NAME;

  /* ---------------- 스테이지 ---------------- */
  PTD.STAGES = [
    { id: 1, name: '1번 도로', sub: '푸른 풀숲', theme: 'grass', waves: 10, lives: 20, coins: 280, hpScale: 1.0,
      pool: { n: ['rattata'], f: ['pidgey'], t: ['geodude'] }, boss: 'boss_onix',
      path: [[-1, 1], [11, 1], [11, 4], [2, 4], [2, 7], [14, 7]],
      reward: { coins: 450, gems: 20, tickets: 3 }, repeat: { coins: 180, tickets: 1 } },
    { id: 2, name: '달빛 동굴', sub: '어두운 지하 터널', theme: 'cave', waves: 12, lives: 20, coins: 340, hpScale: 1.6,
      pool: { n: ['rattata', 'zubat'], f: ['zubat'], t: ['geodude'] }, boss: 'boss_snorlax',
      path: [[3, -1], [3, 6], [7, 6], [7, 2], [10, 2], [10, 7], [14, 7]],
      reward: { coins: 700, gems: 25, tickets: 3 }, repeat: { coins: 260, tickets: 1 } },
    { id: 3, name: '푸른 해변', sub: '파도가 치는 모래사장', theme: 'beach', waves: 12, lives: 20, coins: 400, hpScale: 2.1,
      pool: { n: ['rattata', 'slowpoke'], f: ['pidgey', 'zubat'], t: ['slowpoke', 'geodude'] }, boss: 'boss_gyarados',
      path: [[-1, 1], [12, 1], [12, 7], [1, 7], [1, 3], [9, 3], [9, 5], [5, 5]],
      reward: { coins: 1000, gems: 30, tickets: 4 }, repeat: { coins: 360, tickets: 1 } },
    { id: 4, name: '유령의 탑', sub: '으스스한 보랏빛 묘지', theme: 'haunted', waves: 15, lives: 20, coins: 460, hpScale: 7.0,
      pool: { n: ['gastly', 'rattata'], f: ['zubat', 'gastly'], t: ['geodude', 'slowpoke'] }, boss: 'boss_gengar',
      path: [[-1, 4], [3, 4], [3, 1], [6, 1], [6, 7], [9, 7], [9, 1], [12, 1], [12, 9]],
      reward: { coins: 1500, gems: 40, tickets: 4 }, repeat: { coins: 520, tickets: 2 } },
    { id: 5, name: '챔피언 로드', sub: '마지막 시련의 화산길', theme: 'volcano', waves: 15, lives: 20, coins: 520, hpScale: 13.0,
      pool: { n: ['gastly', 'pidgey'], f: ['zubat', 'pidgey'], t: ['slowpoke', 'geodude'] }, boss: 'boss_mewtwo',
      path: [[-1, 8], [1, 8], [1, 1], [4, 1], [4, 6], [7, 6], [7, 1], [10, 1], [10, 6], [14, 6]],
      reward: { coins: 2400, gems: 60, tickets: 6 }, repeat: { coins: 800, tickets: 2 } }
  ];

  /** 웨이브 구성 자동 생성 (웨이브가 갈수록 수·체력 증가, 마지막은 보스) */
  PTD.genWaves = function (st) {
    const out = [];
    for (let w = 1; w <= st.waves; w++) {
      const k = w - 1;
      const hpMul = st.hpScale * (1 + 0.22 * k + 0.012 * k * k);
      const base = 6 + Math.floor(w * 1.3);
      const pick = (arr, i) => arr[i % arr.length];
      const groups = [{ e: pick(st.pool.n, w), n: Math.ceil(base * 0.7), gap: 0.9, delay: 0 }];
      if (w >= 2 && w % 2 === 0) groups.push({ e: pick(st.pool.f, w >> 1), n: Math.ceil(base * 0.5), gap: 0.55, delay: 2 });
      if ((w >= 3 && w % 3 === 0) || (w >= 6 && w % 2 === 1)) groups.push({ e: pick(st.pool.t, w), n: Math.max(2, Math.floor(w / 2.5)), gap: 1.8, delay: 3 });
      const boss = (w === st.waves);
      if (boss) groups.push({ e: st.boss, n: 1, gap: 0, delay: 6 });
      out.push({ w, groups, hpMul, boss });
    }
    return out;
  };

  /* ---------------- 도감 ---------------- */
  PTD.ENEMY_ONLY_DEX = {
    onix: { no: 95, name: '롱스톤', types: ['rock'], desc: '땅속을 파고드는 거대한 바위뱀. 1번 도로를 가로막는 보스.' }
  };
  PTD.DEX_MILESTONES = [
    { n: 5, gems: 10 }, { n: 10, tickets: 2 }, { n: 15, gems: 20 }, { n: 20, tickets: 3 }, { n: 28, gems: 50, tickets: 5 }
  ];
  PTD.GACHA_POOL = (function () {
    const p = [[], [], [], []];
    Object.keys(SP).forEach(function (id) { if (SP[id].gacha) p[SP[id].rarity].push(id); });
    return p;
  })();
  /** 도감 항목 목록 (번호순) */
  PTD.dexList = function () {
    const m = {};
    Object.keys(SP).forEach(function (id) { m[id] = { id: id, no: SP[id].no, name: SP[id].name, types: [SP[id].type], desc: SP[id].desc, species: true }; });
    Object.keys(EN).forEach(function (id) {
      const e = EN[id]; if (e.kind === 'boss') return;
      if (!m[e.sprite]) m[e.sprite] = { id: e.sprite, no: 0, name: e.name, types: e.types, desc: '', species: false };
    });
    Object.keys(PTD.ENEMY_ONLY_DEX).forEach(function (id) { const d = PTD.ENEMY_ONLY_DEX[id]; m[id] = { id: id, no: d.no, name: d.name, types: d.types, desc: d.desc, species: false }; });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return a.no - b.no; });
  };
})(typeof window !== 'undefined' ? window : globalThis);
