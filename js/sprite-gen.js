/* ============================================================
   sprite-gen.js - 체형(archetype)별 도트 자동 생성기
   직접 그린 스프라이트가 없는 포켓몬을 색·체형·특징 플래그로 그려냅니다.
   spec: { a:체형, c:주색, l:배색, x:포인트색, f:'플래그', k:크기 }
   플래그: r 귀 / h 뿔 / f 꼬리불꽃 / c 볏 / w 날개 / t 꼬리 여러개 / s 반점 / a 팔 들기
   나중에 PNG로 교체하려면 sprites.js의 D[id]만 채워 넣으면 이 파일보다 우선합니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, K = '#1c1c28', W = '#fafafa';
  const KEY = { R: '#e04838', O: '#f08030', Y: '#f8d030', G: '#58b848', B: '#4890e0', P: '#9068c8', K: '#f898b8', N: '#b07840',
    W: '#f4f0e8', S: '#a0a0b0', T: '#50b8a8', D: '#585868', C: '#68c8e0', L: '#a8d848' };
  function rgb(h) { h = KEY[h] || h; return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function hex(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function dark(h, f) { return hex(rgb(h).map(function (v) { return v * (f || 0.72); })); }
  function light(h, f) { return hex(rgb(h).map(function (v) { return v + (255 - v) * (f || 0.4); })); }

  const GEN = {
    /* 네발 짐승 (옆모습, 왼쪽을 봄) */
    quad: function (c, d, l, x, k, f) {
      const o = [];
      if (f.f) o.push(['R', 15, 8, 2, 2, '#f8d030'], ['R', 16, 6, 2, 2, '#e84820']);
      if (f.t) o.push(['E', 16.5, 10, 2, 3.4, c], ['E', 15, 8, 1.6, 3, d], ['E', 17.5, 8, 1.4, 3, l]); else o.push(['E', 16.4, 11, 2.4, 1.4 * k, d]);
      o.push(['R', 5, 14, 2, 4, d], ['R', 8, 15, 2, 3, c], ['R', 12, 14, 2, 4, d], ['R', 14, 15, 2, 3, c],
        ['E', 11, 12.6, 5.8 * k, 3.6 * k, c], ['E', 11, 14, 3.4 * k, 1.8, l]);
      if (f.s) o.push(['P', 10, 11, d], ['P', 13, 12, d], ['P', 12, 10, d]);
      o.push(['E', 5.6, 9.2, 3.5 * k, 3 * k, c], ['E', 3.4, 10.8, 1.6, 1.2, l], ['P', 2, 10, K]);
      if (f.r) o.push(['T', 5, 3, 4, 7, 7, 7, c], ['T', 8, 3, 7, 7, 9, 7, d]); else o.push(['T', 6, 5, 5, 7, 7, 7, d]);
      if (f.h) o.push(['T', 3, 4, 4, 7, 5, 7, x]);
      if (f.c) o.push(['T', 7, 4, 6, 7, 9, 7, x]);
      o.push(['P', 5, 8, K], ['P', 5, 7, W]);
      return o;
    },
    /* 두발 보행 (정면) */
    biped: function (c, d, l, x, k, f) {
      const o = [];
      if (f.f) o.push(['R', 15, 14, 2, 2, '#f8d030'], ['R', 16, 12, 2, 2, '#e84820']);
      o.push(['L', 12, 15, 17, 14, d], ['Rm', 6, 16, 3, 3, d], ['E', 10, 12, 4.4 * k, 4.6 * k, c], ['E', 10, 12.6, 2.8 * k, 3.2 * k, l],
        ['Em', 4.2, 11.4, 1.6, 2.6, c], ['Pm', 3, 14, d]);
      if (f.a) o.push(['Em', 3.6, 8, 1.4, 2.4, c]);
      if (f.s) o.push(['Pm', 7, 11, d], ['P', 10, 9, d]);
      o.push(['E', 10, 5.4, 3.8 * k, 3.4 * k, c]);
      if (f.r) o.push(['Tm', 5, 0, 6, 4, 8, 3, c], ['Pm', 6, 1, d]);
      else o.push(['Tm', 6, 2, 6, 4, 8, 3, d]);
      if (f.h) o.push(['T', 10, 0, 9, 3, 11, 3, x]);
      if (f.c) o.push(['Tm', 8, 1, 9, -1, 10, 2, x]);
      o.push(['Pm', 8, 5, K], ['Pm', 8, 4, W], ['R', 9, 7, 2, 1, dark(d)]);
      return o;
    },
    /* 새 (옆모습) */
    bird: function (c, d, l, x, k, f) {
      const o = [];
      o.push(['T', 17, 9, 19, 14, 14, 13, d], ['T', 16, 12, 19, 17, 13, 14, c]);
      o.push(['L', 9, 16, 9, 19, '#e8a838'], ['L', 12, 16, 12, 19, '#e8a838']);
      o.push(['E', 11, 12, 5.2 * k, 3.8 * k, c], ['E', 9.4, 13.4, 3, 1.8, l]);
      if (f.w) o.push(['T', 12, 11, 19, 3, 15, 12, d], ['T', 11, 11, 16, 1, 14, 11, x], ['T', 10, 11, 6, 2, 7, 10, d]);
      else o.push(['E', 12.6, 11.4, 3.4, 2, d]);
      o.push(['E', 6, 8, 3.2, 2.9, c]);
      if (f.c) o.push(['T', 5, 2, 6, 6, 8, 6, x], ['T', 7, 1, 7, 6, 9, 6, d]);
      o.push(['T', 1, 8, 4, 7, 4, 10, '#f0a830'], ['P', 5, 7, K], ['P', 5, 6, W], ['E', 7.5, 10.6, 1.4, 1, l]);
      return o;
    },
    /* 둥글둥글한 몸 (정면) */
    blob: function (c, d, l, x, k, f) {
      const o = [];
      o.push(['Rm', 5, 16, 3, 2, d], ['E', 10, 11.6, 6.4 * k, 5.8 * k, c], ['E', 10, 13.4, 4.2 * k, 3.4 * k, l]);
      if (f.r) o.push(['Tm', 4, 1, 5, 6, 8, 5, c], ['Pm', 5, 3, d]);
      if (f.c) o.push(['E', 10, 3, 2.4, 2, x]);
      if (f.h) o.push(['T', 10, 0, 8, 5, 12, 5, x]);
      if (f.s) o.push(['Pm', 5, 9, d], ['Pm', 4, 12, d], ['P', 10, 7, d]);
      if (f.a) o.push(['Em', 3.4, 12, 1.4, 2, c]);
      o.push(['Pm', 7, 10, K], ['Pm', 7, 9, W], ['R', 9, 12, 2, 1, dark(d)], ['Em', 4.6, 11.8, 1.1, 0.8, '#f87888']);
      return o;
    },
    /* 뱀·용 (꿈틀) */
    serpent: function (c, d, l, x, k, f) {
      const o = [];
      const pts = [[15, 16], [11, 17], [7, 15.4], [6.4, 12], [10, 10.4], [12.6, 7.4]];
      for (let i = 0; i < pts.length; i++) { const r = (1.6 + i * 0.22) * k; o.push(['E', pts[i][0], pts[i][1], r + 0.6, r, i % 2 ? c : d]); }
      o.push(['E', 11, 11.6, 1.6, 1, l], ['E', 7.6, 15.6, 2, 1, l]);
      o.push(['E', 12.6, 4.6, 3.4 * k, 2.8 * k, c]);
      if (f.c) o.push(['T', 9, 4, 12, 0, 13, 4, x], ['T', 13, 2, 17, 0, 15, 5, x]);
      if (f.h) o.push(['T', 10, 3, 9, 0, 12, 2, x]);
      if (f.w) o.push(['T', 7, 14, 1, 9, 5, 15, l], ['T', 15, 14, 19, 9, 16, 15, l]);
      o.push(['T', 3, 18, 1, 16, 4, 16, d], ['P', 14, 4, K], ['P', 14, 3, W], ['R', 10, 6, 5, 1, K]);
      return o;
    },
    /* 물고기 (옆모습) */
    fish: function (c, d, l, x, k, f) {
      const o = [];
      o.push(['T', 16, 10, 19, 5, 19, 15, d], ['T', 10, 4, 13, 1, 14, 6, x || d]);
      o.push(['E', 9.4, 10.4, 6.6 * k, 4.4 * k, c], ['E', 9, 12.4, 4.6 * k, 2, l], ['T', 8, 13, 10, 18, 12, 13, d]);
      if (f.h) o.push(['T', 3, 8, 0, 5, 3, 6, x]);
      if (f.s) o.push(['P', 10, 8, d], ['P', 12, 10, d], ['P', 8, 9, d]);
      o.push(['E', 4.6, 9, 1.4, 1.4, W], ['P', 4, 9, K], ['R', 2, 12, 3, 1, K]);
      return o;
    },
    /* 벌레 (정면 + 다리) */
    bug: function (c, d, l, x, k, f) {
      const o = [];
      if (f.w) o.push(['E', 4.2, 7, 3.2, 5.2, light(x || W, .2)], ['E', 15.8, 7, 3.2, 5.2, light(x || W, .2)]);
      o.push(['L', 5, 11, 2, 14, d], ['L', 5, 14, 2, 17, d], ['L', 14, 11, 17, 14, d], ['L', 14, 14, 17, 17, d]);
      o.push(['E', 10, 14.4, 3.6 * k, 4.2 * k, c], ['E', 10, 14.6, 2.2, 3, l], ['E', 10, 9, 3.4 * k, 2.8 * k, c]);
      if (f.s) o.push(['P', 9, 14, d], ['P', 11, 16, d]);
      o.push(['Pm', 8, 8, K], ['Pm', 8, 7, W], ['Lm', 8, 6, 6, 2, d]);
      if (f.h) o.push(['T', 10, 1, 8, 6, 12, 6, x || d], ['Tm', 3, 11, 0, 8, 4, 8, x || d]);
      return o;
    },
    /* 애벌레 */
    worm: function (c, d, l, x, k, f) {
      const o = [['E', 15, 15, 2.8, 2.6, d], ['E', 11.5, 14.6, 3.2, 3, c], ['E', 8, 14.6, 3, 3, d], ['E', 5, 12, 4 * k, 3.8 * k, c], ['Em', 4.6, 17.4, 0, 0, d]];
      o.push(['P', 4, 12, K], ['P', 4, 11, W], ['R', 3, 14, 3, 1, '#d84848'], ['Lm', 5, 8, 4, 5, x || '#e85050'], ['L', 7, 8, 8, 5, x || '#e85050']);
      if (f.h) o.push(['T', 5, 4, 4, 9, 7, 9, x || '#e0e0e0']);
      if (f.s) o.push(['P', 11, 13, d], ['P', 8, 14, c]);
      o.push(['R', 9, 17, 2, 1, d], ['R', 13, 17, 2, 1, d]);
      return o;
    },
    /* 번데기 */
    cocoon: function (c, d, l, x, k, f) {
      return [['E', 10, 11.4, 4.6 * k, 7 * k, c], ['E', 10, 12.6, 3, 4.4, l], ['R', 7, 6, 6, 1, d], ['R', 7, 16, 6, 1, d],
        ['Rm', 7, 9, 3, 1, K], ['P', 8, 9, W], ['P', 11, 9, W], ['T', 10, 2, 8, 6, 12, 6, x || d], ['Pm', 6, 12, d]];
    },
    /* 박쥐·날개 */
    bat: function (c, d, l, x, k, f) {
      return [['Tm', 9, 5, 0, 3, 3, 11, d], ['Tm', 9, 9, 0, 12, 5, 15, d], ['Tm', 9, 8, 2, 7, 5, 13, light(d, .2)],
        ['E', 10, 10.4, 3.2 * k, 3.6 * k, c], ['E', 10, 11.8, 1.8, 2, l], ['Tm', 7, 1, 6, 6, 9, 6, c], ['E', 10, 6.4, 3 * k, 2.6 * k, c],
        ['Pm', 8, 6, '#e83838'], ['R', 9, 8, 2, 1, W], ['Pm', 8, 8, W], ['Pm', 8, 17, d]];
    },
    /* 식물 */
    plant: function (c, d, l, x, k, f) {
      const o = [['Em', 6.6, 17, 2.8, 1.4, d], ['E', 10, 12.6, 4.2 * k, 4.4 * k, c], ['E', 10, 13.4, 2.6, 2.6, l]];
      if (f.c) o.push(['Em', 5, 5, 3.2, 3, x || '#f070a0'], ['E', 10, 3.2, 3, 2.8, x || '#f070a0'], ['E', 10, 4, 1.6, 1.4, '#f8e070']);
      else o.push(['Tm', 3, 8, 8, 0, 8, 7, '#48a848'], ['T', 10, 0, 7, 8, 13, 8, '#58c058']);
      o.push(['Em', 3.8, 12, 1.4, 2.4, d], ['Pm', 8, 11, K], ['Pm', 8, 10, W], ['R', 9, 14, 2, 1, K]);
      return o;
    },
    /* 바위 */
    rock: function (c, d, l, x, k, f) {
      const o = [['E', 10, 12.4, 6 * k, 5 * k, c], ['E', 9, 10.6, 3, 2, light(c, .25)], ['Pm', 5, 14, d], ['P', 11, 15, d], ['P', 12, 9, d]];
      if (f.a) o.push(['Em', 2.8, 12, 1.8, 3.4, c]);
      if (f.h) o.push(['Tm', 5, 8, 6, 3, 8, 7, d], ['T', 9, 8, 10, 3, 12, 7, d]);
      o.push(['Pm', 7, 11, K], ['Pm', 7, 10, W], ['R', 8, 14, 4, 1, K]);
      return o;
    },
    /* 껍질 */
    shell: function (c, d, l, x, k, f) {
      const o = [['E', 10, 14.6, 6.8 * k, 3.4, l], ['E', 10, 10.4, 6 * k, 5.4 * k, d], ['E', 10, 10, 4.6 * k, 4 * k, c], ['L', 10, 6, 10, 14, d], ['L', 6, 8, 7, 13, d], ['L', 14, 8, 13, 13, d]];
      if (f.h) o.push(['Tm', 7, 3, 8, 0, 9, 5, x || '#f0f0f0']);
      o.push(['E', 4.6, 14.4, 2.4, 2, l], ['P', 4, 14, K], ['P', 4, 13, W], ['Rm', 5, 17, 2, 2, l]);
      return o;
    },
    /* 인간형 (근육·초능력 등) */
    humanoid: function (c, d, l, x, k, f) {
      const o = [['Rm', 6, 15, 3, 4, d], ['R', 7, 9, 6, 7, c], ['R', 8, 10, 4, 4, l], ['R', 7, 13, 6, 1, x || d]];
      o.push(['Em', 4, 11, 1.4, 3, c], ['Pm', 3, 13, l]);
      if (f.a) o.push(['Em', 3.4, 7, 1.4, 2.6, c], ['Pm', 3, 5, l]);
      o.push(['E', 10, 5.4, 3.4 * k, 3.2 * k, c]);
      if (f.r) o.push(['Tm', 5, 1, 6, 5, 8, 4, c]);
      if (f.h) o.push(['T', 10, 0, 8, 4, 12, 4, x || d]);
      if (f.c) o.push(['E', 10, 2, 3, 1.8, x || d]);
      o.push(['Pm', 8, 5, K], ['Pm', 8, 4, W], ['R', 9, 7, 2, 1, dark(d)]);
      return o;
    },
    /* 떠다니는 구체 */
    float: function (c, d, l, x, k, f) {
      const o = [];
      if (f.h) o.push(['Em', 3, 10, 2, 1.6, x || d], ['Pm', 2, 8, d]);
      if (f.a) o.push(['Lm', 6, 15, 5, 19, d], ['Lm', 8, 16, 8, 19, d], ['Lm', 10, 16, 10, 19, d]);
      o.push(['E', 10, 10, 5.6 * k, 5.4 * k, c], ['E', 9, 8, 2.8, 2, light(c, .35)]);
      if (f.s) o.push(['Pm', 6, 11, d], ['P', 10, 14, d]);
      if (f.w) o.push(['T', 10, 1, 7, 6, 13, 6, x || d]);
      o.push(['Em', 6.6, 10, 1.4, 1.5, W], ['Pm', 6, 10, K], ['R', 8, 13, 4, 1, K]);
      return o;
    },
    /* 두더지 */
    mole: function (c, d, l, x, k, f) {
      const o = [['E', 10, 13, 5.6 * k, 4.6 * k, c], ['E', 10, 14, 3.4, 3, l], ['Em', 3.8, 14, 1.8, 2.6, d], ['Pm', 2, 17, W], ['Pm', 3, 17, W],
        ['E', 10, 8.8, 4 * k, 3.4 * k, c], ['E', 10, 10.6, 1.6, 1.2, x || '#f08090'], ['Pm', 7, 8, K], ['Pm', 7, 7, W]];
      if (f.h) o.push(['Tm', 4, 7, 6, 3, 8, 7, d], ['T', 10, 3, 9, 6, 11, 6, d]);
      if (f.r) o.push(['Tm', 5, 5, 6, 8, 8, 6, d]);
      return o;
    }
  };

  /** 인물 도트 (스토리 대화창 초상화) : 머리색·피부·옷·장식 */
  function human(sp) {
    const sk = sp.skin || '#f8d0a8', hr = sp.hair || '#3a2a20', cl = sp.cloth || '#4890e0', ac = sp.acc || '#e04838', st = sp.style || 'short';
    const o = [];
    o.push(['E', 10, 17.4, 7.4, 4, cl], ['E', 10, 16.4, 4, 1.6, dark(cl)]);
    if (st === 'coat') o.push(['R', 9, 14, 2, 6, W], ['Tm', 6, 14, 8, 20, 4, 20, W]);
    o.push(['R', 8, 12, 4, 3, sk]);
    if (st === 'long') o.push(['E', 10, 8, 6, 6.6, hr]);
    o.push(['E', 10, 7, 4.8, 5, sk]);
    if (st === 'cap') { o.push(['E', 10, 3.8, 5.2, 2.6, ac], ['R', 5, 4, 10, 1.6, ac], ['R', 10, 5, 6, 1, dark(ac)], ['P', 10, 1, W]); }
    else if (st === 'spiky') { o.push(['E', 10, 3.6, 5.2, 2.8, hr], ['Tm', 4, 3, 4, -1, 7, 3, hr], ['T', 8, 3, 10, -2, 12, 3, hr]); }
    else if (st === 'bald') { o.push(['E', 10, 2.8, 3.6, 1.2, light(sk, .2)]); }
    else if (st === 'long') { o.push(['E', 10, 3.6, 5.2, 2.6, hr], ['Rm', 4, 4, 2, 9, hr]); }
    else if (st === 'bun') { o.push(['E', 10, 3.6, 5.2, 2.6, hr], ['E', 10, 0.8, 1.6, 1.4, hr]); }
    else if (st === 'coat') { o.push(['E', 10, 3.4, 5.2, 2.4, '#c8c8d0'], ['Rm', 5, 4, 1, 3, '#c8c8d0']); }
    else { o.push(['E', 10, 3.6, 5.2, 2.6, hr], ['Rm', 4, 5, 2, 2, hr]); }
    if (sp.glasses) o.push(['R', 6, 7, 3, 2, 'rgba(0,0,0,0)'], ['Rm', 6, 7, 3, 1, K], ['Pm', 9, 7, K]); else o.push(['Pm', 7, 7, K], ['Pm', 7, 6, K]);
    o.push(['R', 9, 10, 2, 1, '#c05050'], ['Pm', 6, 9, '#f0a0a0']);
    if (sp.mark) o.push(['Em', 5, 14, 1.6, 1.4, sp.mark]);
    return o;
  }

  PTD.SpriteGen = {
    KEY: KEY, shade: dark, tint: light,
    /** spec -> op 배열. 알 수 없는 체형은 blob 으로 대체 */
    make: function (sp) {
      if (sp.a === 'human') return human(sp);
      const c = KEY[sp.c] || sp.c || '#a0a0b0', d = dark(c), l = KEY[sp.l] ? KEY[sp.l] : (sp.l || light(c, .55)), x = sp.x ? (KEY[sp.x] || sp.x) : null;
      const f = {}; String(sp.f || '').split('').forEach(function (ch) { f[ch] = true; });
      const fn = GEN[sp.a] || GEN.blob;
      return fn(c, d, l, x || d, sp.k || 1, f);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
