/* ============================================================
   data.js - 게임 데이터 (포켓몬, 적, 스테이지, 설정값)
   로직/UI 코드가 아닌 "데이터"만 모아 둔 파일입니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD = g.PTD || {};

  PTD.CFG = {
    TILE: 40, COLS: 14, ROWS: 9, W: 560, H: 360,
    MAX_TEAM: 6, MAX_COPIES: 3, MAX_LV: 60, MAX_STAR: 5, MAX_TIER: 3,
    COPY_COST: [1, 1, 1],          // 같은 포켓몬 N번째 배치 비용 배율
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
    rock:     { n: '바위',   c: '#b8a038' }, flying:  { n: '비행',   c: '#a890f0' },
    fighting: { n: '격투',   c: '#c03028' }, ground:  { n: '땅',     c: '#e0c068' },
    bug:      { n: '벌레',   c: '#a8b820' }, dark:    { n: '악',     c: '#705848' },
    steel:    { n: '강철',   c: '#b8b8d0' }
  };
  const SE = { fire: ['grass', 'ice', 'bug', 'steel'], water: ['fire', 'rock', 'ground'], grass: ['water', 'rock', 'ground'], electric: ['water', 'flying'],
    ice: ['grass', 'dragon', 'flying', 'ground'], ghost: ['psychic', 'ghost'], psychic: ['poison', 'fighting'], dragon: ['dragon'],
    rock: ['fire', 'ice', 'flying', 'bug'], flying: ['grass', 'fighting', 'bug'], poison: ['grass'], normal: [],
    fighting: ['normal', 'ice', 'rock', 'dark', 'steel'], ground: ['fire', 'electric', 'poison', 'rock', 'steel'], bug: ['grass', 'psychic', 'dark'],
    dark: ['psychic', 'ghost'], steel: ['ice', 'rock'] };
  const NVE = { fire: ['fire', 'water', 'rock', 'dragon'], water: ['water', 'grass', 'dragon'],
    grass: ['fire', 'grass', 'poison', 'flying', 'dragon', 'bug'], electric: ['electric', 'grass', 'dragon', 'ground'],
    ice: ['fire', 'water', 'ice', 'steel'], normal: ['rock', 'steel'], ghost: ['normal', 'dark'], psychic: ['psychic', 'steel', 'dark'],
    poison: ['poison', 'rock', 'ghost', 'ground'], rock: ['fighting', 'ground', 'steel'], flying: ['electric', 'rock', 'steel'], dragon: [],
    fighting: ['poison', 'flying', 'psychic', 'bug'], ground: ['grass', 'bug'], bug: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel'],
    dark: ['fighting', 'dark'], steel: ['fire', 'water', 'electric', 'steel'] };
  PTD.TYPE_SE = SE; PTD.TYPE_NVE = NVE;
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

  PTD.addSpecies = add;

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
    pikachu:  { name: '피카츄', types: ['electric'],         hp: 28,  speed: 84, def: 0, atk: 1, reward: 6,  kind: 'fast',   sprite: 'pikachu' },
    eevee:    { name: '이브이', types: ['normal'],           hp: 42,  speed: 56, def: 1, atk: 1, reward: 6,  kind: 'normal', sprite: 'eevee' },
    gastly:   { name: '고오스', types: ['ghost', 'poison'],  hp: 48,  speed: 56, def: 1, atk: 1, reward: 7,  kind: 'normal', sprite: 'gastly' },
    bulbasaur:{ name: '이상해씨', types: ['grass', 'poison'], hp: 46,  speed: 48, def: 1, atk: 1, reward: 6,  kind: 'normal', sprite: 'bulbasaur' },
    charmander:{ name: '파이리', types: ['fire'],             hp: 44,  speed: 52, def: 1, atk: 1, reward: 6,  kind: 'normal', sprite: 'charmander' },
    geodude:  { name: '꼬마돌', types: ['rock'],             hp: 85,  speed: 30, def: 4, atk: 2, reward: 8,  kind: 'tank',   sprite: 'geodude' },
    slowpoke: { name: '야돈',   types: ['water', 'psychic'], hp: 140, speed: 24, def: 2, atk: 2, reward: 10, kind: 'tank',   sprite: 'slowpoke' },
    ivysaur:  { name: '이상해풀', types: ['grass', 'poison'], hp: 130, speed: 28, def: 3, atk: 2, reward: 10, kind: 'tank',   sprite: 'ivysaur' },
    haunter:  { name: '고우스트', types: ['ghost', 'poison'], hp: 120, speed: 34, def: 3, atk: 2, reward: 10, kind: 'tank',   sprite: 'haunter' },
    charmeleon:{ name: '리자드', types: ['fire'],             hp: 125, speed: 32, def: 3, atk: 2, reward: 10, kind: 'tank',   sprite: 'charmeleon' },
    onix:     { name: '롱스톤', types: ['rock'],             hp: 190, speed: 26, def: 6, atk: 3, reward: 14, kind: 'tank',   sprite: 'onix', scale: 1.2 },
    /* ---- 체육관 관장의 에이스 (각 스테이지 최종 보스) ---- */
    boss_onix:     { name: '롱스톤',   types: ['rock'],            hp: 900,   speed: 26, def: 5,  atk: 6,  reward: 150,  kind: 'boss', sprite: 'onix',     scale: 1.5 },
    boss_starmie:  { name: '아쿠스타', types: ['water', 'psychic'], hp: 2400,  speed: 34, def: 8,  atk: 7,  reward: 250,  kind: 'boss', sprite: 'starmie',  scale: 1.5 },
    boss_raichu:   { name: '라이츄',   types: ['electric'],        hp: 3000,  speed: 34, def: 8,  atk: 7,  reward: 300,  kind: 'boss', sprite: 'raichu',   scale: 1.5 },
    boss_vileplume:{ name: '라플레시아', types: ['grass', 'poison'], hp: 7500,  speed: 24, def: 12, atk: 8,  reward: 400,  kind: 'boss', sprite: 'vileplume', scale: 1.5 },
    boss_weezing:  { name: '또도가스',   types: ['poison'],          hp: 12000, speed: 26, def: 12, atk: 9,  reward: 500,  kind: 'boss', sprite: 'weezing',  scale: 1.5 },
    boss_alakazam: { name: '후딘',     types: ['psychic'],         hp: 18000, speed: 34, def: 12, atk: 10, reward: 650,  kind: 'boss', sprite: 'alakazam', scale: 1.5 },
    boss_arcanine: { name: '윈디',     types: ['fire'],            hp: 28000, speed: 40, def: 15, atk: 11, reward: 800,  kind: 'boss', sprite: 'arcanine', scale: 1.5 },
    boss_mewtwo:   { name: '뮤츠',     types: ['psychic'],        hp: 80000, speed: 32, def: 22, atk: 20, reward: 2000, kind: 'boss', sprite: 'mewtwo',   scale: 1.5 },
    boss_rhydon:   { name: '코뿌리',   types: ['rock'],            hp: 46000, speed: 26, def: 20, atk: 14, reward: 1200, kind: 'boss', sprite: 'rhydon',   scale: 1.5 }
  };
  const KIND_NAME = { normal: '일반', fast: '빠름', tank: '고체력', boss: '보스' };
  PTD.KIND_NAME = KIND_NAME;

  /* ---------------- 스테이지 = 체육관 ----------------
     지역(region)별 체육관 8개. 클리어하면 배지(badge)를 얻고,
     마지막 웨이브 보스는 그 체육관 관장의 에이스 포켓몬입니다.
     badge.n 은 스프라이트 id(badge1~8)와 연결됩니다.                */
  PTD.REGIONS = { kanto: { name: '관동지방', gyms: 8, prologue: 'prologue', epilogue: 'epilogue' } };
  PTD.BADGE_EVENTS = [{ n: 2, tickets: 2 }, { n: 4, tickets: 3, gems: 30 }, { n: 6, tickets: 4, gems: 40 }, { n: 8, tickets: 10, gems: 100 }];
  PTD.STAGES = [
    { id: 1, region: 'kanto', name: '회색 체육관', gym: '회색시티', leader: '웅', ace: '롱스톤', gymType: 'rock',
      badge: { n: 1, name: '그레이배지', color: '#a8a8b0' }, quote: '바위처럼 단단한 방어를 뚫어 보게!',
      theme: 'rock', waves: 10, lives: 20, coins: 280, hpScale: 1.0,
      pool: { n: ['rattata'], f: ['pidgey'], t: ['geodude'] }, boss: 'boss_onix',
      path: [[-1, 1], [11, 1], [11, 4], [2, 4], [2, 7], [14, 7]],
      reward: { coins: 450, gems: 20, tickets: 3 }, repeat: { coins: 180, tickets: 1 } },
    { id: 2, region: 'kanto', name: '블루 체육관', gym: '블루시티', leader: '이슬', ace: '아쿠스타', gymType: 'water',
      badge: { n: 2, name: '블루배지', color: '#4a90e0' }, quote: '내 물 포켓몬들의 파도를 막아 보라구!',
      theme: 'beach', waves: 10, lives: 20, coins: 330, hpScale: 1.7,
      pool: { n: ['rattata', 'eevee'], f: ['pidgey', 'zubat'], t: ['slowpoke'] }, boss: 'boss_starmie',
      path: [[3, -1], [3, 6], [7, 6], [7, 2], [10, 2], [10, 7], [14, 7]],
      reward: { coins: 650, gems: 25, tickets: 3 }, repeat: { coins: 240, tickets: 1 } },
    { id: 3, region: 'kanto', name: '갈색 체육관', gym: '갈색시티', leader: '마티스', ace: '라이츄', gymType: 'electric',
      badge: { n: 3, name: '오렌지배지', color: '#f09030' }, quote: '전기의 힘 앞에선 누구든 찌릿하지!',
      theme: 'city', waves: 12, lives: 20, coins: 380, hpScale: 1.6,
      pool: { n: ['rattata', 'eevee'], f: ['pikachu', 'pidgey'], t: ['geodude'] }, boss: 'boss_raichu',
      path: [[-1, 2], [5, 2], [5, 6], [9, 6], [9, 2], [13, 2], [13, 9]],
      reward: { coins: 900, gems: 25, tickets: 3 }, repeat: { coins: 330, tickets: 1 } },
    { id: 4, region: 'kanto', name: '무지개 체육관', gym: '무지개시티', leader: '민화', ace: '라플레시아', gymType: 'grass',
      badge: { n: 4, name: '레인보배지', color: '#58c858' }, quote: '꽃향기에 취해 쓰러져도 몰라요~',
      theme: 'grass', waves: 12, lives: 20, coins: 430, hpScale: 2.6,
      pool: { n: ['bulbasaur', 'rattata'], f: ['pidgey', 'zubat'], t: ['ivysaur'] }, boss: 'boss_vileplume',
      path: [[-1, 4], [3, 4], [3, 1], [6, 1], [6, 7], [9, 7], [9, 1], [12, 1], [12, 9]],
      reward: { coins: 1200, gems: 30, tickets: 4 }, repeat: { coins: 430, tickets: 1 } },
    { id: 5, region: 'kanto', name: '핑크 체육관', gym: '연분홍시티', leader: '도기', ace: '또도가스', gymType: 'poison',
      badge: { n: 5, name: '핑크배지', color: '#f070b0' }, quote: '독을 품은 닌자의 기술을 보여 주마.',
      theme: 'haunted', waves: 14, lives: 20, coins: 480, hpScale: 3.8,
      pool: { n: ['gastly', 'zubat'], f: ['zubat', 'pidgey'], t: ['haunter', 'geodude'] }, boss: 'boss_weezing',
      path: [[-1, 1], [12, 1], [12, 7], [1, 7], [1, 3], [9, 3], [9, 5], [5, 5]],
      reward: { coins: 1600, gems: 35, tickets: 4 }, repeat: { coins: 560, tickets: 2 } },
    { id: 6, region: 'kanto', name: '골드 체육관', gym: '노랑시티', leader: '초련', ace: '후딘', gymType: 'psychic',
      badge: { n: 6, name: '골드배지', color: '#e8b830' }, quote: '...당신이 올 줄 알고 있었어.',
      theme: 'psychic', waves: 14, lives: 20, coins: 540, hpScale: 5.5,
      pool: { n: ['gastly', 'eevee'], f: ['pikachu', 'zubat'], t: ['haunter', 'slowpoke'] }, boss: 'boss_alakazam',
      path: [[-1, 7], [2, 7], [2, 2], [5, 2], [5, 6], [8, 6], [8, 2], [11, 2], [11, 7], [14, 7]],
      reward: { coins: 2100, gems: 40, tickets: 4 }, repeat: { coins: 720, tickets: 2 } },
    { id: 7, region: 'kanto', name: '크림슨 체육관', gym: '쌍둥이섬', leader: '강연', ace: '윈디', gymType: 'fire',
      badge: { n: 7, name: '크림슨배지', color: '#e84820' }, quote: '활활 타오르는 열기에 녹아 버려라!',
      theme: 'volcano', waves: 15, lives: 20, coins: 600, hpScale: 10,
      pool: { n: ['charmander', 'rattata'], f: ['pidgey', 'zubat'], t: ['charmeleon', 'geodude'] }, boss: 'boss_arcanine',
      path: [[-1, 8], [1, 8], [1, 1], [4, 1], [4, 6], [7, 6], [7, 1], [10, 1], [10, 6], [14, 6]],
      reward: { coins: 2700, gems: 50, tickets: 5 }, repeat: { coins: 900, tickets: 2 } },
    { id: 8, region: 'kanto', name: '그린 체육관', gym: '상록시티', leader: '비주기', ace: '코뿌리', gymType: 'rock',
      badge: { n: 8, name: '그린배지', color: '#48a048' }, quote: '여기까지 온 걸 후회하게 해 주지.',
      theme: 'earth', waves: 15, lives: 20, coins: 660, hpScale: 26,
      pool: { n: ['geodude', 'eevee'], f: ['pikachu', 'pidgey'], t: ['onix', 'slowpoke'] }, boss: 'boss_rhydon',
      path: [[-1, 0], [12, 0], [12, 8], [1, 8], [1, 2], [10, 2], [10, 6], [4, 6], [4, 4], [7, 4]],
      reward: { coins: 3500, gems: 70, tickets: 6 }, repeat: { coins: 1200, tickets: 2 } }
    ,{ id: 9, region: 'kanto', league: true, requireBadges: 8, name: '포켓몬 리그', gym: '챔피언 로드 끝', leader: '신호의 주인', ace: '뮤츠', gymType: 'psychic',
      badge: { n: 9, name: '챔피언 증표', color: '#f0c030' }, quote: '...나는 누구지? 왜 나는 혼자지?',
      theme: 'league', waves: 20, lives: 20, coins: 800, hpScale: 25,
      pool: { n: ['gastly', 'eevee', 'bulbasaur'], f: ['pikachu', 'pidgey', 'zubat'], t: ['onix', 'slowpoke', 'haunter'] }, boss: 'boss_mewtwo',
      path: [[-1, 4], [2, 4], [2, 1], [11, 1], [11, 7], [5, 7], [5, 4], [8, 4]],
      reward: { coins: 6000, gems: 150, tickets: 10 }, repeat: { coins: 2000, tickets: 3 } }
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
  PTD.ENEMY_ONLY_DEX = {};
  PTD.DEX_MILESTONES = [
    { n: 10, tickets: 2 }, { n: 25, gems: 20 }, { n: 50, tickets: 5 }, { n: 75, gems: 40 }, { n: 100, tickets: 8 }, { n: 125, gems: 60 }, { n: 151, gems: 100, tickets: 10 }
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
