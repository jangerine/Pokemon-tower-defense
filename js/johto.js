/* ============================================================
   johto.js - 2세대 (조토지방) 도감 152~251 + 체육관 8곳 + 리그
   kanto.js 의 registerTable 로 포켓몬을 등록하고, 스테이지/보스/배지를 추가합니다.
   줄 형식은 kanto.js 와 같습니다: 번호|id|이름|속성|형태|진화|희귀도|체형|주색|배색|플래그|포인트색
   형태 ba = 새끼 포켓몬(피츄 등), g2 = 2단 진화 중 Lv.30 이상에서 진화하는 최종형
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, SP = PTD.SPECIES;

  const TABLE = [
    '152|chikorita|치코리타|grass|b3|bayleef||quad|L|Y|c|', '153|bayleef|베이리프|grass|m3|meganium||quad|L|Y|c|', '154|meganium|메가니움|grass|f3|||quad|L|K|cs|',
    '155|cyndaquil|브케인|fire|b3|quilava||quad|B|Y|f|', '156|quilava|마그케인|fire|m3|typhlosion||quad|B|Y|f|', '157|typhlosion|블레이범|fire|f3|||quad|B|Y|fh|',
    '158|totodile|리아코|water|b3|croconaw||biped|B|Y||', '159|croconaw|엘리게이|water|m3|feraligatr||biped|B|Y|c|R', '160|feraligatr|장크로다일|water|f3|||biped|B|Y|ch|R',
    '161|sentret|꼬리선|normal|b2|furret||quad|N|W||', '162|furret|다꼬리|normal|f2|||quad|N|W|t|',
    '163|hoothoot|부우부|flying|b2|noctowl||bird|N|W||', '164|noctowl|야부엉|flying|f2|||bird|N|W|c|',
    '165|ledyba|레디바|bug|b2|ledian||bug|R|W|s|', '166|ledian|레디안|bug|f2|||bug|R|W|sw|',
    '167|spinarak|페이검|bug|b2|ariados||bug|G|Y|s|', '168|ariados|아리아도스|bug|f2|||bug|R|Y|s|',
    '169|crobat|크로뱃|poison|g2|||bat|P|S||',
    '170|chinchou|초라기|water|b2|lanturn||fish|B|Y|h|', '171|lanturn|랜턴|water|f2|||fish|B|Y|h|',
    '172|pichu|피츄|electric|ba|pikachu||quad|Y|W|r|', '173|cleffa|삐|normal|ba|clefairy||biped|K|W|r|', '174|igglybuff|푸푸린|normal|ba|jigglypuff||blob|K|W||',
    '175|togepi|토게피|normal|b2|togetic||blob|W|Y|s|', '176|togetic|토게틱|normal|f2|||blob|W|K|sa|',
    '177|natu|네이티|psychic|b2|xatu||bird|G|Y||', '178|xatu|네이티오|psychic|f2|||bird|G|Y|wc|R',
    '179|mareep|메리프|electric|b3|flaaffy||quad|W|Y||', '180|flaaffy|보송송|electric|m3|ampharos||quad|K|W|h|', '181|ampharos|전룡|electric|f3|||biped|Y|W|h|R',
    '182|bellossom|아르코|grass|f3|||plant|G|W|c|R',
    '183|marill|마릴|water|b2|azumarill||blob|B|W|r|', '184|azumarill|마릴리|water|f2|||blob|B|W|r|',
    '185|sudowoodo|꼬지모|rock|s||1|rock|N|G|a|', '186|politoed|왕구리|water|f3|||blob|G|Y|c|',
    '187|hoppip|통통코|grass|b3|skiploom||blob|K|G|c|', '188|skiploom|두코|grass|m3|jumpluff||blob|G|K|c|', '189|jumpluff|솜솜코|grass|f3|||blob|B|W|c|K',
    '190|aipom|에이팜|normal|s||1|quad|P|Y|t|',
    '191|sunkern|해너츠|grass|b2|sunflora||plant|Y|W||', '192|sunflora|해루미|grass|f2|||plant|Y|G|c|',
    '193|yanma|왕자리|bug|s||1|bug|R|G|w|G',
    '194|wooper|우파|water|b2|quagsire||blob|B|W|r|', '195|quagsire|누오|water|f2|||mole|B|W||',
    '196|espeon|에브이|psychic|f2||2|quad|P|K|rc|R', '197|umbreon|블래키|dark|f2||2|quad|D|Y|rs|',
    '198|murkrow|니로우|dark|s||1|bird|D|S|c|R',
    '199|slowking|야도킹|water|f2|||quad|K|W|c|Y',
    '200|misdreavus|무우마|ghost|s||1|float|P|D|a|',
    '201|unown|안농|psychic|s||0|float|D|W||',
    '202|wobbuffet|마자용|psychic|s||1|blob|B|D||',
    '203|girafarig|키링키|normal|s||1|quad|Y|N|h|',
    '204|pineco|피콘|bug|b2|forretress||shell|N|W||', '205|forretress|쏘콘|steel|f2|||shell|S|P|h|',
    '206|dunsparce|노고치|normal|s||0|serpent|Y|W||',
    '207|gligar|글라이거|ground|s||1|bat|P|S|h|',
    '208|steelix|강철톤|steel|g2|||serpent|S|W|ch|',
    '209|snubbull|블루|normal|b2|granbull||quad|K|W|r|', '210|granbull|그랑블루|normal|f2|||quad|P|W|rh|',
    '211|qwilfish|침바루|water|s||1|fish|N|W|hs|',
    '212|scizor|핫삼|steel|g2|||bug|R|S|wh|S',
    '213|shuckle|단단지|bug|s||1|shell|R|Y||',
    '214|heracross|헤라크로스|bug|s||2|bug|B|W|h|',
    '215|sneasel|포푸니|dark|s||1|biped|D|R|r|',
    '216|teddiursa|깜지곰|normal|b2|ursaring||quad|N|Y|r|', '217|ursaring|링곰|normal|f2|||biped|N|Y|r|',
    '218|slugma|마그마그|fire|b2|magcargo||worm|R|Y|f|', '219|magcargo|마그카르고|fire|f2|||shell|R|Y|f|',
    '220|swinub|꾸꾸리|ice|b2|piloswine||quad|N|W|h|', '221|piloswine|메꾸리|ice|f2|||quad|N|W|h|',
    '222|corsola|코산호|water|s||1|shell|K|W|h|',
    '223|remoraid|총어|water|b2|octillery||fish|S|W||', '224|octillery|대포무노|water|f2|||float|R|W|a|',
    '225|delibird|딜리버드|ice|s||1|bird|R|W||',
    '226|mantine|만타인|water|s||2|bat|B|W||',
    '227|skarmory|무장조|steel|s||2|bird|S|W|w|',
    '228|houndour|델빌|dark|b2|houndoom||quad|D|N|h|', '229|houndoom|헬가|dark|f2|||quad|D|N|hf|',
    '230|kingdra|킹드라|dragon|g2|||fish|B|W|hw|C',
    '231|phanpy|코코리|ground|b2|donphan||quad|B|W||', '232|donphan|코리갑|ground|f2|||quad|S|W|h|',
    '233|porygon2|폴리곤2|normal|f2||2|float|R|B|h|',
    '234|stantler|노라키|normal|s||1|quad|N|W|h|',
    '235|smeargle|루브도|normal|s||0|quad|W|N|t|',
    '236|tyrogue|배루키|fighting|ba|hitmonlee,hitmonchan,hitmontop||humanoid|P|W||', '237|hitmontop|카포에라|fighting|s||2|humanoid|N|W|a|',
    '238|smoochum|뽀뽀라|ice|ba|jynx||humanoid|K|W|c|', '239|elekid|에레키드|electric|ba|electabuzz||humanoid|Y|D||', '240|magby|마그비|fire|ba|magmar||humanoid|R|Y|f|',
    '241|miltank|밀탱크|normal|s||2|quad|K|W|h|',
    '242|blissey|해피너스|normal|f2|||blob|K|W|a|',
    '243|raikou|라이코|electric|s||3|quad|Y|P|ch|', '244|entei|앤테이|fire|s||3|quad|N|R|cf|', '245|suicune|스이쿤|water|s||3|quad|B|W|c|P',
    '246|larvitar|애버라스|rock|b3|pupitar||biped|G|Y||', '247|pupitar|데기라스|rock|m3|tyranitar||biped|S|G|h|', '248|tyranitar|마기라스|dark|f3|||biped|G|S|hc|R',
    '249|lugia|루기아|psychic|s||3|bird|W|B|wc|', '250|hooh|칠색조|fire|s||3|bird|R|Y|wfc|', '251|celebi|세레비|grass|s||3|float|L|W|w|G'
  ];
  PTD.registerTable(TABLE);

  /* ---------- 1세대 포켓몬의 2세대 진화 / 새끼 포켓몬 연결 ---------- */
  function patch(id, o) { if (SP[id]) Object.assign(SP[id], o); }
  patch('golbat', { evolveTo: 'crobat', evolveLv: 30, evolveCost: 2500 });
  patch('onix', { evolveTo: 'steelix', evolveLv: 30, evolveCost: 2500 });
  patch('slowpoke', { evolveTo: ['slowbro', 'slowking'] });
  patch('poliwhirl', { evolveTo: ['poliwrath', 'politoed'] });
  patch('gloom', { evolveTo: ['vileplume', 'bellossom'] });
  patch('seadra', { evolveTo: 'kingdra', evolveLv: 30, evolveCost: 2500 });
  patch('scyther', { evolveTo: 'scizor', evolveLv: 30, evolveCost: 2500 });
  patch('porygon', { evolveTo: 'porygon2', evolveLv: 24, evolveCost: 1800 });
  patch('chansey', { evolveTo: 'blissey', evolveLv: 24, evolveCost: 1800 });
  patch('eevee', { evolveTo: ['vaporeon', 'jolteon', 'flareon', 'espeon', 'umbreon'] });
  patch('tyrogue', { evolveLv: 20, evolveCost: 900 });
  // 특별한 능력치 조정
  patch('unown', { base: { atk: 7, spd: 1.6, range: 2.6 }, role: '빠른 염동 연타', traits: ['에스퍼 속성', '매우 빠른 공격', '낮은 배치 비용'], desc: '고대 문자를 닮은 신비한 포켓몬. 글자마다 힘이 다르다.' });
  patch('lugia', { base: { atk: 42, spd: 1.0, range: 3.4 }, atkType: 'splash', radius: 46, proj: 'wind', fx: { slow: { f: .55, dur: 2 }, ignoreDef: .4 }, role: '광범위 폭풍 + 감속',
    traits: ['에스퍼 속성', '이동속도 감소 45%', '방어력 40% 무시', '전설의 포켓몬'], desc: '소용돌이 바다 깊은 곳에서 잠든 바다의 수호신. 날갯짓 한 번이 폭풍을 부른다.' });
  patch('hooh', { base: { atk: 44, spd: .95, range: 3.2 }, atkType: 'splash', radius: 50, fx: { burn: { dur: 4, dps: .46 } }, role: '성스러운 불꽃',
    traits: ['불꽃 속성', '강력한 화상', '광범위 공격', '전설의 포켓몬'], desc: '일곱 빛깔 날개를 가진 무지개의 수호자. 성스러운 불꽃이 전장을 태운다.' });
  patch('celebi', { base: { atk: 36, spd: 1.2, range: 3.3 }, fx: { poison: { dur: 4, dps: .5, max: 9 }, stun: { ch: .1, dur: .6 } }, role: '시간을 건너는 숲의 정령',
    traits: ['풀 속성', '독 중첩 (최대 9)', '마비 10%', '전설의 포켓몬'], desc: '시간을 건너는 숲의 수호신. 나타나는 곳마다 숲이 되살아난다.' });
  patch('raikou', { atkType: 'chain', chain: 4, role: '4연쇄 번개', traits: ['전기 속성', '4체 연쇄 번개', '마비', '전설의 포켓몬'], desc: '번개구름과 함께 달리는 전설의 짐승. 포효가 천둥이 된다.' });
  patch('entei', { desc: '화산의 분화와 함께 태어났다는 전설의 짐승. 달릴 때마다 불길이 번진다.' });
  patch('suicune', { desc: '북풍과 함께 달리며 물을 맑게 한다는 전설의 짐승.' });

  PTD.finalizeSpecies();

  /* ---------- 새 일반 적 / 보스 ---------- */
  const EN = PTD.ENEMIES;
  function en(id, name, types, kind, hp, speed, def, reward) { EN[id] = { name: name, types: types, hp: hp, speed: speed, def: def, atk: kind === 'tank' ? 2 : 1, reward: reward, kind: kind, sprite: id }; }
  en('sentret', '꼬리선', ['normal'], 'normal', 44, 54, 1, 6);   en('hoothoot', '부우부', ['flying'], 'fast', 28, 76, 0, 6);
  en('ledyba', '레디바', ['bug'], 'fast', 28, 78, 0, 6);        en('spinarak', '페이검', ['bug'], 'normal', 46, 50, 1, 6);
  en('marill', '마릴', ['water'], 'normal', 50, 48, 1, 7);       en('mareep', '메리프', ['electric'], 'normal', 48, 52, 1, 7);
  en('phanpy', '코코리', ['ground'], 'tank', 130, 28, 3, 10);   en('houndour', '델빌', ['dark'], 'fast', 40, 70, 1, 7);
  en('snubbull', '블루', ['normal'], 'normal', 52, 48, 1, 7);   en('swinub', '꾸꾸리', ['ice'], 'normal', 54, 46, 1, 7);
  en('teddiursa', '깜지곰', ['normal'], 'tank', 135, 28, 3, 10); en('pineco', '피콘', ['bug'], 'tank', 140, 26, 5, 10);
  en('aipom', '에이팜', ['normal'], 'normal', 46, 56, 1, 6);    en('machop', '알통몬', ['fighting'], 'normal', 56, 46, 2, 8);
  en('mankey', '망키', ['fighting'], 'fast', 34, 74, 1, 7);     en('magnemite', '코일', ['electric'], 'normal', 50, 50, 3, 8);
  en('sneasel', '포푸니', ['dark', 'ice'], 'fast', 36, 82, 1, 8); en('larvitar', '애버라스', ['rock', 'ground'], 'tank', 160, 26, 5, 12);
  /* 체육관 관장의 에이스 (보스: hp 는 배율 없이 그대로 적용) */
  EN.boss_pidgeot = { name: '피죤투', types: ['flying'], hp: 62000, speed: 44, def: 20, atk: 14, reward: 1500, kind: 'boss', sprite: 'pidgeot', scale: 1.5 };
  EN.boss_scizor = { name: '핫삼', types: ['bug', 'steel'], hp: 70000, speed: 42, def: 24, atk: 15, reward: 1700, kind: 'boss', sprite: 'scizor', scale: 1.5 };
  EN.boss_miltank = { name: '밀탱크', types: ['normal'], hp: 66000, speed: 36, def: 24, atk: 16, reward: 1900, kind: 'boss', sprite: 'miltank', scale: 1.5 };
  EN.boss_gengar = { name: '팬텀', types: ['ghost', 'poison'], hp: 76000, speed: 38, def: 26, atk: 17, reward: 2100, kind: 'boss', sprite: 'gengar', scale: 1.5 };
  EN.boss_poliwrath = { name: '강챙이', types: ['water', 'fighting'], hp: 130000, speed: 34, def: 30, atk: 18, reward: 2300, kind: 'boss', sprite: 'poliwrath', scale: 1.5 };
  EN.boss_steelix = { name: '강철톤', types: ['steel', 'ground'], hp: 160000, speed: 26, def: 40, atk: 19, reward: 2600, kind: 'boss', sprite: 'steelix', scale: 1.6 };
  EN.boss_piloswine = { name: '메꾸리', types: ['ice', 'ground'], hp: 180000, speed: 30, def: 32, atk: 20, reward: 2900, kind: 'boss', sprite: 'piloswine', scale: 1.5 };
  EN.boss_kingdra = { name: '킹드라', types: ['water', 'dragon'], hp: 130000, speed: 36, def: 34, atk: 21, reward: 3300, kind: 'boss', sprite: 'kingdra', scale: 1.5 };
  EN.boss_lugia = { name: '루기아', types: ['psychic', 'flying'], hp: 240000, speed: 30, def: 36, atk: 24, reward: 5000, kind: 'boss', sprite: 'lugia', scale: 1.6 };

  /* ---------- 조토지방 ---------- */
  PTD.REGIONS.johto = { name: '조토지방', gyms: 8, prologue: 'prologue2', epilogue: 'epilogue2', requireStage: 9,
    events: [{ n: 2, tickets: 3 }, { n: 4, tickets: 4, gems: 40 }, { n: 6, tickets: 5, gems: 60 }, { n: 8, tickets: 12, gems: 150 }] };
  PTD.REGIONS.johto.events.forEach(function (e) { e.key = 'j' + e.n; });

  function gym(id, o) {
    return Object.assign({ id: id, region: 'johto', lives: 20, repeat: { coins: Math.round(o.reward.coins * .35), tickets: Math.max(2, o.reward.tickets - 3) } }, o);
  }
  const J = [
    gym(10, { name: '윙 체육관', gym: '바람마을', leader: '비상', ace: '피죤투', gymType: 'flying', badge: { n: 10, name: '윙배지', color: '#78b8f0' }, quote: '하늘을 지배하는 바람 앞에 서 보겠나?',
      theme: 'grass', waves: 15, coins: 700, hpScale: 22, pool: { n: ['sentret', 'hoothoot', 'rattata'], f: ['hoothoot', 'pidgey', 'ledyba'], t: ['phanpy', 'marill'] }, boss: 'boss_pidgeot',
      path: [[-1, 1], [11, 1], [11, 4], [2, 4], [2, 7], [12, 7]], reward: { coins: 3000, gems: 40, tickets: 5 } }),
    gym(11, { name: '인섹트 체육관', gym: '이끼마을', leader: '호일', ace: '핫삼', gymType: 'bug', badge: { n: 11, name: '인섹트배지', color: '#a8c030' }, quote: '벌레 연구는 내가 최고지! 한 번 맞서 볼래?',
      theme: 'grass', waves: 15, coins: 750, hpScale: 23, pool: { n: ['ledyba', 'spinarak'], f: ['ledyba', 'zubat'], t: ['pineco', 'geodude'] }, boss: 'boss_scizor',
      path: [[-1, 7], [4, 7], [4, 2], [9, 2], [9, 6], [13, 6], [13, 9]], reward: { coins: 3400, gems: 45, tickets: 5 } }),
    gym(12, { name: '플레인 체육관', gym: '꽃밭시티', leader: '꼭두', ace: '밀탱크', gymType: 'normal', badge: { n: 12, name: '플레인배지', color: '#f0a0c0' }, quote: '으앙~ 우리 밀탱크는 엄청 강하다구!',
      theme: 'city', waves: 15, coins: 800, hpScale: 19, pool: { n: ['snubbull', 'sentret', 'aipom'], f: ['pikachu', 'hoothoot'], t: ['teddiursa', 'phanpy'] }, boss: 'boss_miltank',
      path: [[-1, 4], [2, 4], [2, 1], [6, 1], [6, 7], [10, 7], [10, 2], [14, 2]], reward: { coins: 3800, gems: 50, tickets: 6 } }),
    gym(13, { name: '미스트 체육관', gym: '종탑마을', leader: '유빈', ace: '팬텀', gymType: 'ghost', badge: { n: 13, name: '미스트배지', color: '#9a70c8' }, quote: '안개 속에서 길을 잃은 자는 돌아오지 못하지.',
      theme: 'haunted', waves: 16, coins: 850, hpScale: 20, pool: { n: ['gastly', 'houndour'], f: ['zubat', 'ledyba'], t: ['haunter', 'slowpoke'] }, boss: 'boss_gengar',
      path: [[-1, 1], [3, 1], [3, 7], [7, 7], [7, 2], [11, 2], [11, 9]], reward: { coins: 4200, gems: 55, tickets: 6 } }),
    gym(14, { name: '스톰 체육관', gym: '폭포섬', leader: '사도', ace: '강챙이', gymType: 'fighting', badge: { n: 14, name: '스톰배지', color: '#d05040' }, quote: '폭포를 맨몸으로 맞으며 단련한 주먹이다!',
      theme: 'beach', waves: 16, coins: 900, hpScale: 33, pool: { n: ['machop', 'mankey'], f: ['houndour', 'pikachu'], t: ['teddiursa', 'geodude'] }, boss: 'boss_poliwrath',
      path: [[-1, 3], [12, 3], [12, 5], [1, 5], [1, 8], [14, 8]], reward: { coins: 4600, gems: 60, tickets: 7 } }),
    gym(15, { name: '미네랄 체육관', gym: '등대항', leader: '규리', ace: '강철톤', gymType: 'steel', badge: { n: 15, name: '미네랄배지', color: '#b0b8c8' }, quote: '등대처럼 흔들리지 않는 강철의 마음을 보여 줄게.',
      theme: 'rock', waves: 16, coins: 950, hpScale: 38, pool: { n: ['snubbull', 'mareep', 'magnemite'], f: ['pikachu', 'hoothoot'], t: ['pineco', 'onix'] }, boss: 'boss_steelix',
      path: [[-1, 6], [3, 6], [3, 1], [8, 1], [8, 6], [11, 6], [11, 2], [14, 2]], reward: { coins: 5000, gems: 65, tickets: 7 } }),
    gym(16, { name: '글레이셔 체육관', gym: '눈보라마을', leader: '류옹', ace: '메꾸리', gymType: 'ice', badge: { n: 16, name: '글레이셔배지', color: '#80d8f0' }, quote: '추위에 오래 단련된 노인이라 얕보지 말게.',
      theme: 'snow', waves: 18, coins: 1000, hpScale: 32, pool: { n: ['swinub', 'marill', 'sneasel'], f: ['hoothoot', 'zubat', 'sneasel'], t: ['phanpy', 'swinub', 'onix'] }, boss: 'boss_piloswine',
      path: [[-1, 2], [5, 2], [5, 6], [2, 6], [2, 8], [12, 8], [12, 4], [8, 4]], reward: { coins: 5600, gems: 70, tickets: 8 } }),
    gym(17, { name: '라이징 체육관', gym: '용의 마을', leader: '이향', ace: '킹드라', gymType: 'dragon', badge: { n: 17, name: '라이징배지', color: '#6058e0' }, quote: '용을 다루는 자에게만 허락된 문이다. 증명해 봐!',
      theme: 'volcano', waves: 18, coins: 1050, hpScale: 21, pool: { n: ['larvitar', 'houndour', 'charmander'], f: ['zubat', 'sneasel'], t: ['charmeleon', 'onix'] }, boss: 'boss_kingdra',
      path: [[-1, 4], [4, 4], [4, 1], [9, 1], [9, 4], [12, 4], [12, 7], [3, 7], [3, 8]], reward: { coins: 6200, gems: 75, tickets: 8 } }),
    gym(18, { league: true, requireBadges: 8, name: '조토 리그', gym: '소용돌이 바다', leader: '바다의 수호자', ace: '루기아', gymType: 'psychic', badge: { n: 18, name: '조토 챔피언 증표', color: '#e8e8ff' }, quote: '…깊은 곳에서 부르는 소리를 들었는가.',
      theme: 'league', waves: 20, coins: 1200, hpScale: 30, pool: { n: ['houndour', 'gastly', 'eevee'], f: ['sneasel', 'hoothoot', 'ledyba'], t: ['onix', 'haunter', 'larvitar'] }, boss: 'boss_lugia',
      path: [[-1, 7], [2, 7], [2, 2], [5, 2], [5, 6], [8, 6], [8, 1], [11, 1], [11, 5], [13, 5], [13, 9]], reward: { coins: 12000, gems: 200, tickets: 12 }, repeat: { coins: 3500, tickets: 4 } })
  ];
  J.forEach(function (s) { PTD.STAGES.push(s); });

  /* ---------- 배지 도트 / 인물 초상화 ---------- */
  const sp = PTD.SPRITE_SPECS, bf = { 10: 'w', 11: 'd', 12: '', 13: 'o', 14: 'f', 15: 'h', 16: 'd', 17: 's', 18: 'o' };
  J.forEach(function (s) { sp['badge' + s.badge.n] = { a: 'badge', c: s.badge.color, f: bf[s.id], l: '#ffffff' }; });
  sp.h_l10 = { a: 'human', style: 'cap', hair: '#3a2a20', cloth: '#78b8f0', acc: '#78b8f0' };
  sp.h_l11 = { a: 'human', style: 'short', hair: '#58a028', cloth: '#a8c030', glasses: true };
  sp.h_l12 = { a: 'human', style: 'long', hair: '#e8a0c0', cloth: '#f0a0c0' };
  sp.h_l13 = { a: 'human', style: 'bald', hair: '#9a9aa8', cloth: '#6a4a98', skin: '#e8d0b8' };
  sp.h_l14 = { a: 'human', style: 'spiky', hair: '#d04030', cloth: '#d05040', skin: '#d8a878' };
  sp.h_l15 = { a: 'human', style: 'bun', hair: '#3a3a50', cloth: '#b0b8c8' };
  sp.h_l16 = { a: 'human', style: 'coat', glasses: false, hair: '#c8c8d0', cloth: '#80d8f0' };
  sp.h_l17 = { a: 'human', style: 'long', hair: '#c03030', cloth: '#6058e0' };
  sp.h_sea = { a: 'human', style: 'long', hair: '#c8e8ff', cloth: '#4890e0', skin: '#e8e8f8' };
  sp.h_hana = { a: 'human', style: 'bun', hair: '#58a048', cloth: '#58b848' };

  /* ---------- 도감 보상 ---------- */
  PTD.DEX_MILESTONES.push({ n: 175, tickets: 8 }, { n: 200, gems: 80 }, { n: 225, tickets: 10 }, { n: 251, gems: 150, tickets: 15 });
  PTD.JOHTO_COUNT = Object.keys(SP).length;
})(typeof window !== 'undefined' ? window : globalThis);
