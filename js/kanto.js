/* ============================================================
   kanto.js - 관동 도감 151마리 전체 데이터
   data.js에 직접 작성한 27마리 외의 포켓몬을 "표 한 줄"로 정의하고
   형태(FORMS) + 속성별 역할(ROLE)로 능력치를 계산해 등록합니다.
   (밸런스를 바꾸고 싶으면 FORMS / ROLE 숫자만 고치면 됩니다.)
   줄 형식: 도감번호|id|이름|속성|형태|진화|희귀도|체형|주색|배색|플래그|포인트색|크기
   형태: b3/m3/f3 = 3단 진화 1·2·3단계, b2/f2 = 2단 진화 1·2단계, s = 진화 없음
   체형 hand = sprites.js 에 직접 그린 도트 사용
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, SP = PTD.SPECIES;

  const FORMS = {
    b3: { lvBase: 1,  atk: 6,  cost: 65,  up: 80,  evoLv: 16, evoCost: 700,  t: 0, rar: 0 },
    m3: { lvBase: 16, atk: 15, cost: 92,  up: 330, evoLv: 32, evoCost: 3000, t: 1, rar: 1 },
    f3: { lvBase: 32, atk: 34, cost: 135, up: 900, t: 2, rar: 2 },
    b2: { lvBase: 1,  atk: 9,  cost: 80,  up: 100, evoLv: 24, evoCost: 1800, t: 0, rar: 0 },
    f2: { lvBase: 24, atk: 26, cost: 130, up: 600, t: 2, rar: 2 },
    s:  { lvBase: 1,  t: 0 },
    ba: { lvBase: 1,  atk: 5,  cost: 55,  up: 70,  evoLv: 14, evoCost: 600, t: 0, rar: 0 },
    g2: { lvBase: 30, atk: 32, cost: 135, up: 850, t: 2, rar: 2 }
  };
  const S_ATK = [10, 16, 30, 40], S_COST = [70, 100, 160, 250], S_UP = [100, 250, 450, 900];

  function pct(v) { return Math.round((1 - v) * 100); }
  /** 속성별 전투 역할. t = 단계(0 기본, 1 중간, 2 최종/희귀) */
  const ROLE = {
    normal: function (t) { return { am: 1, spd: 1.3, range: 2.2 + .1 * t, proj: 'normal', fx: { crit: { ch: .1 + .04 * t, mul: 2 } }, role: '치명타 공격', tr: ['치명타 ' + (10 + 4 * t) + '% (2배)'] }; },
    fire: function (t) { return { am: 1, spd: .95, range: 2.3 + .2 * t, atkType: 'splash', radius: 36 + 6 * t, proj: 'ember', fx: { burn: { dur: 3, dps: .26 + .04 * t } }, role: '범위 공격 + 화상', tr: ['화상 효과', '범위 공격'] }; },
    water: function (t) { const f = +(.72 - .08 * t).toFixed(2); return { am: 1, spd: 1.0, range: 2.5 + .1 * t, proj: 'bubble', fx: { slow: { f: f, dur: 1.6 + .2 * t } }, role: '안정적 공격 + 감속', tr: ['이동속도 감소 ' + pct(f) + '%', '단일 대상'] }; },
    grass: function (t) { return { am: 1, spd: 1.0, range: 2.4 + .2 * t, proj: 'leaf', fx: { poison: { dur: 4, dps: .3 + .04 * t, max: 5 + t } }, role: '지속 피해', tr: ['독 중첩 (최대 ' + (5 + t) + ')', '지속 피해'] }; },
    electric: function (t) {
      const o = { am: .95, spd: 1.2, range: 2.4 + .2 * t, proj: 'bolt', fx: { stun: { ch: .1 + .04 * t, dur: .6 } }, role: '빠른 공격 + 마비', tr: ['마비 ' + (10 + 4 * t) + '%'] };
      if (t >= 2) { o.atkType = 'chain'; o.chain = 3; o.role = '3연쇄 번개'; o.tr.push('3체 연쇄 번개'); } return o;
    },
    ice: function (t) { const f = +(.66 - .05 * t).toFixed(2); return { am: 1, spd: .95, range: 2.5 + .2 * t, atkType: t >= 1 ? 'splash' : 'single', radius: 34, proj: 'ice', fx: { slow: { f: f, dur: 1.8 }, stun: { ch: .06 + .04 * t, dur: 1.1, kind: 'freeze' } }, role: '빙결 + 감속', tr: ['이동속도 감소 ' + pct(f) + '%', '빙결 ' + (6 + 4 * t) + '%'] }; },
    poison: function (t) { return { am: .95, spd: 1.2, range: 2.4 + .1 * t, proj: 'sonic', fx: { poison: { dur: 3.5, dps: .3 + .04 * t, max: 4 + t } }, role: '독 중첩', tr: ['독 중첩 (최대 ' + (4 + t) + ')'] }; },
    ground: function (t) { return { am: 1.5, spd: .6, range: 1.9 + .1 * t, atkType: 'splash', radius: 34 + 4 * t, proj: 'quake', fx: t >= 2 ? { stun: { ch: .12, dur: .7 } } : {}, role: '묵직한 범위 일격', tr: ['느리지만 강력한 한 방', '범위 공격'].concat(t >= 2 ? ['기절 12%'] : []) }; },
    rock: function (t) { return { am: 1.5, spd: .55, range: 1.8 + .1 * t, atkType: 'splash', radius: 32 + 4 * t, proj: 'rock', fx: {}, role: '묵직한 범위 일격', tr: ['느리지만 강력한 한 방', '소범위 공격'] }; },
    fighting: function (t) { return { am: 1.05, spd: 1.4, range: 1.9 + .1 * t, proj: 'normal', fx: { crit: { ch: .2 + .02 * t, mul: 2.2 } }, role: '근접 연타 + 치명타', tr: ['치명타 ' + (20 + 2 * t) + '% (2.2배)', '빠른 공격'] }; },
    flying: function (t) { return { am: .9, spd: 1.4, range: 3.1 + .1 * t, proj: 'wind', fx: {}, role: '장거리 저격', tr: ['긴 사거리', '단일 대상'] }; },
    bug: function (t) { const f = +(.75 - .05 * t).toFixed(2); return { am: .95, spd: 1.3, range: 2.3 + .1 * t, proj: 'leaf', fx: { slow: { f: f, dur: 1.5 } }, role: '견제 + 감속', tr: ['이동속도 감소 ' + pct(f) + '%', '빠른 공격'] }; },
    psychic: function (t, rar) {
      const o = { am: 1, spd: 1.0, range: 2.8 + .2 * t, proj: 'psy', fx: { ignoreDef: .5 + .05 * t }, role: '염동력 공격', tr: ['방어력 ' + Math.round((.5 + .05 * t) * 100) + '% 무시'] };
      if (t >= 1) { o.atkType = 'multi'; o.multi = t >= 2 ? 3 : 2; o.am = t >= 2 ? .8 : .9; o.role = '다중 타겟 염동력'; o.tr.push(o.multi + '체 동시 공격'); } return o;
    },
    ghost: function (t) { const o = { am: 1, spd: .95, range: 2.4 + .1 * t, proj: 'shadow', fx: { ignoreDef: 1 }, role: '방어 무시', tr: ['방어력 무시'] };
      if (t >= 1) { o.fx.curse = { dur: 2.5, mul: +(1.1 + .05 * t).toFixed(2) }; o.tr.push('저주 (받는 피해 증가)'); } return o; },
    dark: function (t) { return { am: 1, spd: 1.25, range: 2.4 + .1 * t, proj: 'shadow', fx: { crit: { ch: .2 + .03 * t, mul: 2.2 } }, role: '급소 노리기', tr: ['치명타 ' + (20 + 3 * t) + '% (2.2배)', '빠른 공격'] }; },
    steel: function (t) { return { am: 1.35, spd: .75, range: 2.1 + .1 * t, atkType: 'splash', radius: 30 + 4 * t, proj: 'rock', fx: t >= 2 ? { stun: { ch: .1, dur: .7 } } : {}, role: '단단한 일격', tr: ['느리지만 묵직한 한 방', '소범위 공격'].concat(t >= 2 ? ['기절 10%'] : []) }; },
    dragon: function (t) { return { am: 1.1, spd: .85, range: 2.7 + .1 * t, atkType: 'splash', radius: 40 + 6 * t, proj: 'dragon', fx: {}, role: '묵직한 범위 공격', tr: ['강한 범위 피해'] }; }
  };
  const DESC = {
    normal: '평범해 보여도 급소를 노리는 한 방이 일품이다.', fire: '몸에 품은 불꽃으로 주변을 태워 버린다.', water: '물줄기로 적의 걸음을 늦춘다.',
    grass: '독 포자를 뿌려 적을 서서히 약하게 만든다.', electric: '찌릿한 전기로 적을 마비시킨다.', ice: '차가운 기운으로 적을 얼려 버린다.',
    poison: '독으로 적의 체력을 갉아먹는다.', ground: '땅을 울리는 묵직한 일격을 날린다.', rock: '단단한 몸으로 묵직한 공격을 퍼붓는다.',
    fighting: '단련된 주먹과 발로 빠르게 연타한다.', flying: '하늘 높이서 멀리 있는 적을 노린다.', bug: '끈적한 실과 가루로 적을 방해한다.',
    psychic: '염동력으로 적의 방어를 꿰뚫는다.', ghost: '어떤 방어도 통과하는 그림자 공격을 한다.', dragon: '용의 힘으로 한 번에 적진을 쓸어 버린다.', dark: '어둠에 숨어 약점을 정확히 노린다.', steel: '강철 몸으로 묵직하게 적을 두들긴다.'
  };
  function jo(n, a, b) { const c = n.charCodeAt(n.length - 1); if (c < 0xac00 || c > 0xd7a3) return b; return (c - 0xac00) % 28 ? a : b; }

  /* no|id|name|type|form|evo|rar|arch|c|l|flags|x|k */
  const TABLE = [
    '10|caterpie|캐터피|bug|b3|metapod||worm|G|W||R', '11|metapod|단데기|bug|m3|butterfree||cocoon|G|||', '12|butterfree|버터플|bug|f3|||bug|P|W|w|W',
    '13|weedle|뿔충이|poison|b3|kakuna||worm|Y|N|h|R', '14|kakuna|딱충이|poison|m3|beedrill||cocoon|Y|||', '15|beedrill|독침붕|poison|f3|||bug|Y|W|wh|W',
    '17|pidgeotto|피죤|flying|m3|pidgeot|2|bird|N|W|c|R', '18|pidgeot|피죤투|flying|f3||2|bird|N|W|wc|Y',
    '20|raticate|레트라|normal|f2||1|quad|N|W|r|',
    '21|spearow|깨비참|flying|b2|fearow||bird|N|W||R', '22|fearow|깨비드릴조|flying|f2|||bird|N|W|wc|R',
    '23|ekans|아보|poison|b2|arbok||serpent|P|Y||', '24|arbok|아보크|poison|f2|||serpent|P|Y|c|R',
    '27|sandshrew|모래두지|ground|b2|sandslash||mole|Y|W||', '28|sandslash|고지|ground|f2|||mole|N|Y|h|',
    '29|nidoranf|니드런♀|poison|b3|nidorina||quad|B|W|r|', '30|nidorina|니드리나|poison|m3|nidoqueen||quad|B|W|r|', '31|nidoqueen|니드퀸|ground|f3|||biped|B|W|rs|',
    '32|nidoranm|니드런♂|poison|b3|nidorino||quad|P|W|rh|', '33|nidorino|니드리노|poison|m3|nidoking||quad|P|W|rh|', '34|nidoking|니드킹|ground|f3|||biped|P|W|hs|',
    '35|clefairy|삐삐|normal|b2|clefable||biped|K|W|r|', '36|clefable|픽시|normal|f2|||biped|K|W|r|',
    '37|vulpix|식스테일|fire|b2|ninetales||quad|O|Y|rt|', '38|ninetales|나인테일|fire|f2|||quad|Y|W|rt|O',
    '39|jigglypuff|푸린|normal|b2|wigglytuff||blob|K|W|r|', '40|wigglytuff|푸크린|normal|f2|||blob|K|W|r|',
    '42|golbat|골뱃|poison|f2|||bat|P|S||',
    '43|oddish|뚜벅쵸|grass|b3|gloom||plant|B|W||', '44|gloom|냄새꼬|grass|m3|vileplume||plant|B|W|c|R', '45|vileplume|라플레시아|grass|f3|||hand',
    '46|paras|파라스|grass|b2|parasect||bug|O|W|s|', '47|parasect|파라섹트|grass|f2|||bug|O|W|s|R',
    '48|venonat|콘팡|bug|b2|venomoth||bug|P|W||', '49|venomoth|도나리|bug|f2|||bug|P|W|w|K',
    '50|diglett|디그다|ground|b2|dugtrio||mole|N|W||', '51|dugtrio|닥트리오|ground|f2|||mole|N|W||',
    '52|meowth|나옹|normal|b2|persian||quad|Y|W|r|', '53|persian|페르시온|normal|f2|||quad|W|Y|rc|R',
    '54|psyduck|고라파덕|water|b2|golduck||biped|Y|W||', '55|golduck|골덕|water|f2|||biped|B|W|c|Y',
    '56|mankey|망키|fighting|b2|primeape||biped|W|S||', '57|primeape|성원숭|fighting|f2|||biped|W|S|a|R',
    '58|growlithe|가디|fire|b2|arcanine||quad|O|W|r|', '59|arcanine|윈디|fire|f2|||hand',
    '60|poliwag|발챙이|water|b3|poliwhirl||blob|B|W|s|', '61|poliwhirl|슈륙챙이|water|m3|poliwrath||blob|B|W|s|', '62|poliwrath|강챙이|fighting|f3|||biped|B|W|s|',
    '63|abra|케이시|psychic|b3|kadabra||humanoid|Y|N|r|', '64|kadabra|윤겔라|psychic|m3|alakazam||humanoid|Y|N|ra|', '65|alakazam|후딘|psychic|f3|||hand',
    '66|machop|알통몬|fighting|b3|machoke||humanoid|S|B||', '67|machoke|근육몬|fighting|m3|machamp||humanoid|S|B|a|', '68|machamp|괴력몬|fighting|f3|||humanoid|S|B|a|R',
    '69|bellsprout|모다피|grass|b3|weepinbell||plant|Y|W||', '70|weepinbell|우츠동|grass|m3|victreebel||plant|Y|W|c|Y', '71|victreebel|우츠보트|grass|f3|||plant|G|W|c|Y',
    '72|tentacool|왕눈해|water|b2|tentacruel||float|B|R|a|', '73|tentacruel|독파리|water|f2|||float|B|R|a|R',
    '75|graveler|데구리|rock|m3|golem||rock|S|W|a|', '76|golem|딱구리|rock|f3|||rock|N|W|ah|',
    '77|ponyta|포니타|fire|b2|rapidash||quad|W|Y|f|', '78|rapidash|날쌩마|fire|f2|||quad|W|Y|fh|R',
    '80|slowbro|야도란|water|f2|||shell|K|W||',
    '81|magnemite|코일|electric|b2|magneton||float|S|W|h|', '82|magneton|레어코일|electric|f2|||float|S|W|ha|',
    '83|farfetchd|파오리|flying|s||1|bird|N|W|c|G', '84|doduo|두두|flying|b2|dodrio||bird|N|W|c|', '85|dodrio|두트리오|flying|f2|||bird|N|W|cw|',
    '86|seel|쥬쥬|water|b2|dewgong||quad|W|S||', '87|dewgong|쥬레곤|ice|f2|||quad|W|S|h|',
    '88|grimer|질퍽이|poison|b2|muk||blob|P|S|s|', '89|muk|질뻐기|poison|f2|||blob|P|S|s|',
    '90|shellder|셀러|water|b2|cloyster||shell|P|W||', '91|cloyster|파르셀|ice|f2|||shell|S|W|h|',
    '95|onix|롱스톤|rock|s||1|hand',
    '96|drowzee|슬리프|psychic|b2|hypno||biped|Y|N|r|', '97|hypno|슬리퍼|psychic|f2|||biped|Y|W|r|N',
    '98|krabby|크랩|water|b2|kingler||bug|R|W|h|', '99|kingler|킹크랩|water|f2|||bug|R|W|h|',
    '100|voltorb|찌리리공|electric|b2|electrode||float|R|W||', '101|electrode|붐볼|electric|f2|||float|W|R||',
    '102|exeggcute|아라리|grass|b2|exeggutor||blob|K|W|s|', '103|exeggutor|나시|grass|f2|||plant|Y|W|c|G',
    '104|cubone|탕구리|ground|b2|marowak||biped|N|W||', '105|marowak|텅구리|ground|f2|||biped|N|W|a|',
    '106|hitmonlee|시라소몬|fighting|s||2|humanoid|N|W|a|', '107|hitmonchan|홍수몬|fighting|s||2|humanoid|N|W|a|R',
    '108|lickitung|내루미|normal|s||1|quad|K|W||',
    '109|koffing|또가스|poison|b2|weezing||float|P|W|s|', '110|weezing|또도가스|poison|f2|||hand',
    '111|rhyhorn|뿔카노|ground|b2|rhydon||quad|S|W|h|', '112|rhydon|코뿌리|ground|f2|||hand',
    '113|chansey|럭키|normal|s||2|blob|K|W|a|', '114|tangela|덩쿠리|grass|s||1|blob|B|N|s|', '115|kangaskhan|캥카|normal|s||2|biped|N|Y|r|',
    '116|horsea|쏘드라|water|b2|seadra||fish|B|W||', '117|seadra|시드라|water|f2|||fish|B|W|h|Y',
    '118|goldeen|콘치|water|b2|seaking||fish|W|R|h|', '119|seaking|왕콘치|water|f2|||fish|R|W|h|Y',
    '120|staryu|별가사리|water|b2|starmie||float|N|W||', '121|starmie|아쿠스타|water|f2|||hand',
    '122|mrmime|마임맨|psychic|s||2|humanoid|K|W|r|R', '123|scyther|스라크|bug|s||2|bug|G|W|wh|W',
    '124|jynx|루주라|ice|s||2|humanoid|R|K|c|Y', '125|electabuzz|에레브|electric|s||2|humanoid|Y|D|h|',
    '126|magmar|마그마|fire|s||2|humanoid|R|Y|f|', '127|pinsir|쁘사이저|bug|s||2|bug|N|W|h|', '128|tauros|켄타로스|normal|s||2|quad|N|W|h|',
    '129|magikarp|잉어킹|water|b2|gyarados||fish|R|Y|c|', '131|lapras|라프라스|water|s||2|shell|B|W|h|', '132|ditto|메타몽|normal|s||1|blob|P|P||',
    '134|vaporeon|샤미드|water|f2||2|quad|B|W|c|', '135|jolteon|쥬피썬더|electric|f2||2|quad|Y|W|ch|',
    '137|porygon|폴리곤|normal|s||1|float|K|B|h|',
    '138|omanyte|암나이트|rock|b2|omastar||shell|B|Y||', '139|omastar|암스타|rock|f2|||shell|B|Y|h|',
    '140|kabuto|투구|rock|b2|kabutops||shell|N|Y||', '141|kabutops|투구푸스|rock|f2|||biped|N|Y|ah|',
    '142|aerodactyl|프테라|rock|s||2|bird|S|W|wc|',
    '146|moltres|파이어|fire|s||3|bird|O|Y|wfc|R',
    '147|dratini|미뇽|dragon|b3|dragonair||serpent|B|W||', '148|dragonair|신뇽|dragon|m3|dragonite||serpent|B|W|h|C',
    '151|mew|뮤|psychic|s||3|float|K|W|a|'
  ];

  const specs = PTD.SPRITE_SPECS = {};
  function register(table) { table.forEach(function (line) {
    const p = line.split('|'), no = +p[0], id = p[1], name = p[2], type = p[3], form = p[4], evo = p[5], F = FORMS[form];
    let rar = p[6] !== '' && p[6] != null ? +p[6] : F.rar;
    if (form === 's' && rar == null) rar = 1;
    const t = form === 's' ? Math.min(2, rar) : F.t;
    const R = ROLE[type](t, rar);
    const atk = form === 's' ? S_ATK[rar] : F.atk, cost = form === 's' ? S_COST[rar] : F.cost, upv = form === 's' ? S_UP[rar] : F.up;
    const o = {
      id: id, no: no, name: name, type: type, rarity: rar, gacha: true,
      base: { atk: Math.round(atk * R.am * 10) / 10, spd: R.spd, range: R.range },
      gr: { atk: [.06, .055, .05][t], spd: .01, range: .02 }, cost: cost, up: [upv, rar >= 2 ? 1.095 : 1.09], lvBase: F.lvBase,
      atkType: R.atkType || 'single', proj: R.proj, fx: R.fx || {}, role: R.role,
      traits: [PTD.TYPES[type].n + ' 속성'].concat(R.tr),
      desc: name + jo(name, '은', '는') + ' ' + DESC[type]
    };
    if (R.radius) o.radius = R.radius; if (R.chain) o.chain = R.chain; if (R.multi) o.multi = R.multi;
    if (form === 's' && rar === 3) { o.base.atk = S_ATK[3]; o.traits.push('전설의 포켓몬'); }
    if (evo) { o.evolveTo = evo.indexOf(',') >= 0 ? evo.split(',') : evo; o.evolveLv = F.evoLv; o.evolveCost = F.evoCost; }
    o.line = id; // 아래에서 진화 사슬로 다시 계산
    PTD.addSpecies(o);
    if (p[7] && p[7] !== 'hand') specs[id] = { a: p[7], c: p[8], l: p[9] || undefined, f: p[10] || '', x: p[11] || undefined, k: [.9, 1, 1.1][t] * (rar === 3 ? 1.1 : 1) };
  }); }
  register(TABLE);
  PTD.registerTable = register;
  PTD.SPECIES_FORMS = FORMS;

  /* ---------- 기존(직접 작성) 포켓몬 진화 라인 보정 ---------- */
  function patch(id, o) { Object.assign(SP[id], o); }
  patch('pidgey', { evolveTo: 'pidgeotto', evolveLv: 16, evolveCost: 700 });
  patch('rattata', { evolveTo: 'raticate', evolveLv: 24, evolveCost: 1800 });
  patch('zubat', { evolveTo: 'golbat', evolveLv: 24, evolveCost: 1800 });
  patch('slowpoke', { evolveTo: 'slowbro', evolveLv: 24, evolveCost: 1800 });
  patch('geodude', { evolveTo: 'graveler', evolveLv: 16, evolveCost: 700 });
  patch('eevee', { evolveTo: ['vaporeon', 'jolteon', 'flareon'], evolveLv: 24, evolveCost: 1800 });
  patch('gyarados', { lvBase: 24 });
  patch('dragonite', { lvBase: 32 });
  patch('magikarp', { base: { atk: 3, spd: 1.0, range: 2.2 }, role: '대기만성 (진화 전용)', traits: ['물 속성', '약하지만 Lv.24에 갸라도스로 대변신'] });
  patch('magikarp', { desc: '튀어 오르기밖에 못 하는 약한 포켓몬. 하지만 끈기 있게 키우면 …!' });
  patch('moltres', { base: { atk: 40, spd: 1.1, range: 3.2 }, radius: 46, fx: { burn: { dur: 3.5, dps: .42 } }, role: '광범위 화염 + 화상', desc: '불꽃의 날개로 하늘을 가르는 전설의 새. 날갯짓마다 불길이 번진다.' });
  // 나옹 계열: 공격은 전혀 하지 않고 웨이브가 시작될 때마다 돈을 주는 "재물" 캐릭터
  [['meowth', 20], ['persian', 45]].forEach(function (r) {
    patch(r[0], { fx: { waveGold: { amt: r[1] }, noAttack: true },
      role: '재물 (웨이브 수입 전용)', traits: ['노말 속성', '웨이브 시작마다 ' + r[1] + '코인 (★·진화로 증가)', '공격하지 않음'],
      desc: r[0] === 'meowth' ? '이마의 동전으로 행운을 부르는 고양이. 싸우진 않지만 웨이브가 시작될 때마다 코인을 물어다 준다.' : '우아한 걸음걸이의 귀족 고양이. 싸우진 않지만 웨이브마다 많은 코인을 가져온다.' });
  });
  patch('mew', { base: { atk: 38, spd: 1.1, range: 3.4 }, fx: { ignoreDef: .6, stun: { ch: .1, dur: .6 } }, desc: '모든 포켓몬의 유전자를 지녔다는 환상의 포켓몬. 장난스레 적을 가지고 논다.', traits: ['에스퍼 속성', '3체 동시 공격', '방어력 60% 무시', '마비 10%', '전설의 포켓몬'] });

  /* ---------- 진화 사슬 → 계열(line: 맨 앞 단계의 id) ---------- */
  PTD.finalizeSpecies = function () {
    const parentOf = {};
    Object.keys(SP).forEach(function (id) { const e = SP[id].evolveTo; (Array.isArray(e) ? e : e ? [e] : []).forEach(function (t) { if (SP[t]) parentOf[t] = id; }); });
    Object.keys(SP).forEach(function (id) { let r = id, n = 0; while (parentOf[r] && n++ < 6) r = parentOf[r]; SP[id].line = r; });
    PTD.GACHA_POOL = [[], [], [], []];
    Object.keys(SP).forEach(function (id) { SP[id].gacha = true; PTD.GACHA_POOL[SP[id].rarity].push(id); });
    PTD.GACHA_POOL.forEach(function (a) { a.sort(function (x, y) { return SP[x].no - SP[y].no; }); });
    PTD.KANTO_COUNT = Object.keys(SP).length;
  };
  PTD.finalizeSpecies();

  /* ---------- 인물 초상화 (스토리 대화창) ---------- */
  specs.h_player = { a: 'human', style: 'cap', hair: '#3a2a20', cloth: '#4890e0', acc: '#e04838' };
  specs.h_prof = { a: 'human', style: 'coat', glasses: true, hair: '#9a9aa8', cloth: '#5878c8' };
  specs.h_haram = { a: 'human', style: 'spiky', hair: '#c07830', cloth: '#a060c0' };
  specs.h_l1 = { a: 'human', style: 'spiky', hair: '#2a2a30', cloth: '#a08060', skin: '#d8a878' };
  specs.h_l2 = { a: 'human', style: 'bun', hair: '#f0a030', cloth: '#4890e0' };
  specs.h_l3 = { a: 'human', style: 'spiky', hair: '#e8c830', cloth: '#58a048' };
  specs.h_l4 = { a: 'human', style: 'long', hair: '#2a2a30', cloth: '#58a858' };
  specs.h_l5 = { a: 'human', style: 'cap', hair: '#2a2a30', cloth: '#7048a8', acc: '#7048a8' };
  specs.h_l6 = { a: 'human', style: 'long', hair: '#4a3a68', cloth: '#c0a0e8' };
  specs.h_l7 = { a: 'human', style: 'bald', glasses: true, hair: '#9a9aa8', cloth: '#e04838' };
  specs.h_l8 = { a: 'human', style: 'short', hair: '#4a3020', cloth: '#585868' };
  specs.h_sys = { a: 'human', style: 'short', hair: '#707080', cloth: '#303040', skin: '#c8c8d8' };

  PTD.REGIONS.kanto.events = PTD.BADGE_EVENTS;
})(typeof window !== 'undefined' ? window : globalThis);
