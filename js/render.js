/* ============================================================
   render.js - Canvas 렌더링 (전장, 타이틀 배경, 스테이지 미리보기)
   게임 상태(battle)를 읽기만 하고 절대 수정하지 않습니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, C = PTD.CFG, T = C.TILE, TAU = Math.PI * 2;
  const FONT = '"Galmuri9","Galmuri11","NeoDunggeunmo","DotGothic16",monospace';

  const THEMES = {
    grass:   { base: '#78c850', alt: '#68b840', dot: '#58a838', hi: '#98e070', path: '#e0c890', edge: '#b89868', pdot: '#d0b880' },
    cave:    { base: '#6a5e6e', alt: '#5c5260', dot: '#4a4250', hi: '#847892', path: '#a89888', edge: '#786858', pdot: '#988878' },
    beach:   { base: '#f0dca0', alt: '#e8d090', dot: '#d8c078', hi: '#f8ecc0', path: '#c8a868', edge: '#98784a', pdot: '#b89858' },
    haunted: { base: '#54447a', alt: '#483a6c', dot: '#3c3060', hi: '#6c5c94', path: '#9080b0', edge: '#605080', pdot: '#8070a0' },
    volcano: { base: '#5c4a44', alt: '#4e3e3a', dot: '#40322e', hi: '#7a645c', path: '#b09078', edge: '#806048', pdot: '#a08068' },
    rock:    { base: '#8a7e72', alt: '#7c7066', dot: '#6a5e54', hi: '#a0948a', path: '#d0c0a0', edge: '#988466', pdot: '#c0b090' },
    city:    { base: '#9aa0a8', alt: '#8a9098', dot: '#7a8088', hi: '#b4bcc4', path: '#5c606c', edge: '#383c48', pdot: '#6c707c' },
    snow: { base: '#dcecf4', alt: '#d0e4ee', dot: '#c0d8e6', hi: '#f4fbff', path: '#a8b8d8', edge: '#7890b8', pdot: '#98a8c8' },
    league: { base: '#4a3a6c', alt: '#3e3060', dot: '#30244e', hi: '#6a5a8c', path: '#e8d890', edge: '#c0a848', pdot: '#d8c870' },
    psychic: { base: '#7a5aa0', alt: '#6c4e92', dot: '#5c4082', hi: '#9a7ac0', path: '#dcc0ec', edge: '#a888c0', pdot: '#ccaadc' },
    earth:   { base: '#8a6a44', alt: '#7a5c3a', dot: '#6a4e30', hi: '#a08058', path: '#d0b080', edge: '#907048', pdot: '#bea070' }
  };
  function rnd(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function R(x, y, w, h, c) { return function (ctx) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }; }
  function fr(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }

  /* ---------- 타일 장식 (정적, 맵 캐시에 구워 넣음) ---------- */
  const BLOCKS = {
    tree: function (ctx, x, y) {
      fr(ctx, x + 8, y + 32, 24, 4, 'rgba(0,0,0,.18)'); fr(ctx, x + 16, y + 22, 8, 12, '#8a5a30'); fr(ctx, x + 16, y + 22, 3, 12, '#a87040');
      fr(ctx, x + 8, y + 10, 24, 16, '#2f8a3a'); fr(ctx, x + 12, y + 4, 16, 8, '#2f8a3a'); fr(ctx, x + 4, y + 14, 4, 8, '#2f8a3a'); fr(ctx, x + 32, y + 14, 4, 8, '#2f8a3a');
      fr(ctx, x + 12, y + 8, 8, 6, '#48b048'); fr(ctx, x + 10, y + 16, 6, 4, '#48b048'); fr(ctx, x + 24, y + 20, 6, 4, '#256e2e'); fr(ctx, x + 14, y + 24, 12, 2, '#256e2e');
    },
    stal: function (ctx, x, y) {
      fr(ctx, x + 6, y + 32, 28, 4, 'rgba(0,0,0,.25)');
      for (let i = 0; i < 6; i++) { const w = 6 + i * 4, yy = y + 6 + i * 5; fr(ctx, x + 20 - w / 2, yy, w, 5, '#8c8494'); fr(ctx, x + 20 - w / 2, yy, 3, 5, '#aaa2b4'); fr(ctx, x + 20 + w / 2 - 3, yy, 3, 5, '#6c6474'); }
      fr(ctx, x + 18, y + 2, 4, 4, '#8c8494');
    },
    palm: function (ctx, x, y) {
      fr(ctx, x + 8, y + 32, 24, 4, 'rgba(0,0,0,.16)'); fr(ctx, x + 18, y + 16, 4, 18, '#9a6a38'); fr(ctx, x + 20, y + 12, 4, 6, '#9a6a38');
      fr(ctx, x + 6, y + 8, 14, 4, '#38a048'); fr(ctx, x + 22, y + 8, 14, 4, '#38a048'); fr(ctx, x + 12, y + 4, 16, 4, '#48b858'); fr(ctx, x + 4, y + 12, 8, 4, '#2c8a3c'); fr(ctx, x + 28, y + 12, 8, 4, '#2c8a3c');
      fr(ctx, x + 18, y + 12, 6, 4, '#8a5a28');
    },
    grave: function (ctx, x, y) {
      fr(ctx, x + 6, y + 32, 28, 4, 'rgba(0,0,0,.28)'); fr(ctx, x + 10, y + 12, 20, 22, '#a8a0b8'); fr(ctx, x + 12, y + 8, 16, 4, '#a8a0b8'); fr(ctx, x + 14, y + 6, 12, 2, '#a8a0b8');
      fr(ctx, x + 10, y + 12, 4, 22, '#c4bcd0'); fr(ctx, x + 26, y + 12, 4, 22, '#807898'); fr(ctx, x + 18, y + 14, 4, 12, '#6a6280'); fr(ctx, x + 14, y + 18, 12, 4, '#6a6280');
    },
    pylon: function (ctx, x, y) {
      fr(ctx, x + 8, y + 32, 24, 4, 'rgba(0,0,0,.25)'); fr(ctx, x + 12, y + 8, 16, 26, '#c8ccd4'); fr(ctx, x + 12, y + 8, 4, 26, '#e4e8ee'); fr(ctx, x + 24, y + 8, 4, 26, '#9498a4');
      fr(ctx, x + 14, y + 12, 4, 4, '#ffe848'); fr(ctx, x + 22, y + 12, 4, 4, '#ffe848'); fr(ctx, x + 14, y + 20, 4, 4, '#ffe848'); fr(ctx, x + 22, y + 24, 4, 4, '#505868'); fr(ctx, x + 18, y + 2, 4, 8, '#505868'); fr(ctx, x + 16, y + 2, 8, 2, '#f04848');
    },
    crystal: function (ctx, x, y) {
      fr(ctx, x + 6, y + 32, 28, 4, 'rgba(0,0,0,.25)');
      for (let i = 0; i < 5; i++) { const w = 6 + i * 4, yy = y + 8 + i * 5; fr(ctx, x + 20 - w / 2, yy, w, 5, '#c070e8'); fr(ctx, x + 20 - w / 2, yy, 3, 5, '#e8b0ff'); fr(ctx, x + 20 + w / 2 - 3, yy, 3, 5, '#8040b0'); }
      fr(ctx, x + 18, y + 3, 4, 5, '#e8b0ff'); fr(ctx, x + 28, y + 14, 4, 8, '#f090d0'); fr(ctx, x + 8, y + 20, 4, 8, '#f090d0');
    },
    boulder: function (ctx, x, y) {
      fr(ctx, x + 6, y + 32, 28, 4, 'rgba(0,0,0,.28)'); fr(ctx, x + 8, y + 14, 24, 20, '#6a5440'); fr(ctx, x + 12, y + 8, 16, 8, '#6a5440'); fr(ctx, x + 12, y + 10, 8, 6, '#9a7c5c'); fr(ctx, x + 8, y + 14, 4, 20, '#8a6c4c');
      fr(ctx, x + 24, y + 22, 8, 12, '#4a3828'); fr(ctx, x + 16, y + 24, 6, 2, '#4a3828');
    },
    lava: function (ctx, x, y) {
      fr(ctx, x + 6, y + 32, 28, 4, 'rgba(0,0,0,.3)'); fr(ctx, x + 8, y + 14, 24, 20, '#3a2a28'); fr(ctx, x + 12, y + 8, 16, 8, '#3a2a28'); fr(ctx, x + 8, y + 14, 4, 20, '#54403c');
      fr(ctx, x + 16, y + 14, 4, 8, '#f08030'); fr(ctx, x + 20, y + 20, 4, 8, '#f8d030'); fr(ctx, x + 14, y + 22, 6, 4, '#f08030'); fr(ctx, x + 24, y + 14, 4, 4, '#e84820');
    }
  };
  function decoSmall(ctx, theme, kind, x, y, r) {
    const ox = 8 + ((r() * 20) | 0), oy = 8 + ((r() * 20) | 0);
    if (theme === 'grass') {
      if (kind === 1) { fr(ctx, x + ox, y + oy, 2, 6, '#4a9a34'); fr(ctx, x + ox + 4, y + oy + 2, 2, 4, '#4a9a34'); fr(ctx, x + ox - 4, y + oy + 2, 2, 4, '#4a9a34'); }
      else if (kind === 2) { fr(ctx, x + ox, y + oy, 4, 4, r() < .5 ? '#f8f8f8' : '#f86080'); fr(ctx, x + ox + 1, y + oy + 4, 2, 4, '#3a8a2a'); fr(ctx, x + ox + 1, y + oy + 1, 2, 2, '#f8d030'); }
      else { fr(ctx, x + ox, y + oy, 6, 4, '#a8a8a0'); fr(ctx, x + ox, y + oy, 6, 2, '#c8c8c0'); }
    } else if (theme === 'cave') {
      if (kind === 1) fr(ctx, x + ox, y + oy, 6, 4, '#8c8494'); else if (kind === 2) { fr(ctx, x + ox, y + oy, 4, 6, '#58c8e8'); fr(ctx, x + ox, y + oy, 2, 3, '#a8f0ff'); } else fr(ctx, x + ox, y + oy, 4, 4, '#4a4250');
    } else if (theme === 'beach') {
      if (kind === 1) { fr(ctx, x + ox, y + oy, 6, 4, '#f8b8c8'); fr(ctx, x + ox + 2, y + oy - 2, 2, 2, '#f8b8c8'); } else if (kind === 2) { fr(ctx, x + ox, y + oy, 6, 6, '#f08050'); fr(ctx, x + ox + 2, y + oy + 2, 2, 2, '#f8f0c0'); } else fr(ctx, x + ox, y + oy, 6, 4, '#d8c078');
    } else if (theme === 'haunted') {
      if (kind === 1) { fr(ctx, x + ox, y + oy, 2, 8, '#8c7cb0'); fr(ctx, x + ox + 2, y + oy + 2, 2, 4, '#8c7cb0'); } else if (kind === 2) { fr(ctx, x + ox, y + oy, 6, 4, '#c8c0d8'); fr(ctx, x + ox + 4, y + oy - 2, 2, 2, '#c8c0d8'); } else fr(ctx, x + ox, y + oy, 4, 4, '#3c3060');
    } else if (theme === 'city') {
      if (kind === 1) { fr(ctx, x + ox, y + oy, 8, 2, '#f8e060'); } else if (kind === 2) { fr(ctx, x + ox, y + oy, 2, 6, '#ffe848'); fr(ctx, x + ox + 2, y + oy + 2, 2, 4, '#ffe848'); } else fr(ctx, x + ox, y + oy, 4, 4, '#6c707c');
    } else if (theme === 'psychic' || theme === 'league') {
      if (kind === 1) { fr(ctx, x + ox, y + oy, 2, 6, '#f8d8ff'); fr(ctx, x + ox - 2, y + oy + 2, 6, 2, '#f8d8ff'); } else if (kind === 2) fr(ctx, x + ox, y + oy, 4, 4, '#ffb0e0'); else fr(ctx, x + ox, y + oy, 4, 4, '#5c4082');
    } else if (theme === 'earth' || theme === 'rock') {
      if (kind === 1) { fr(ctx, x + ox, y + oy, 8, 4, '#6a5440'); fr(ctx, x + ox, y + oy, 8, 2, '#8a7050'); } else if (kind === 2) fr(ctx, x + ox, y + oy, 4, 4, '#a89870'); else fr(ctx, x + ox, y + oy, 6, 4, '#5a4838');
    } else {
      if (kind === 1) { fr(ctx, x + ox, y + oy, 6, 2, '#f08030'); fr(ctx, x + ox + 2, y + oy + 2, 2, 4, '#f08030'); } else if (kind === 2) fr(ctx, x + ox, y + oy, 4, 4, '#2c201c'); else fr(ctx, x + ox, y + oy, 6, 4, '#7a645c');
    }
  }

  /** 스테이지 지도를 한 장의 캔버스로 미리 그려 둔다 (매 프레임 타일을 다시 그리지 않아 가볍다) */
  function buildMapCanvas(stage, map) {
    const cv = document.createElement('canvas'); cv.width = C.W; cv.height = C.H; const ctx = cv.getContext('2d');
    const th = THEMES[stage.theme] || THEMES.grass, r = rnd(stage.id * 101 + 7), g2 = map.grid;
    for (let row = 0; row < map.rows; row++) for (let col = 0; col < map.cols; col++) {
      const x = col * T, y = row * T, t = g2[row][col];
      if (!t.path) {
        fr(ctx, x, y, T, T, ((col + row) & 1) ? th.alt : th.base);
        for (let i = 0; i < 5; i++) fr(ctx, x + ((r() * 18) | 0) * 2, y + ((r() * 18) | 0) * 2, 2, 2, r() < .6 ? th.dot : th.hi);
      } else {
        fr(ctx, x, y, T, T, th.path);
        for (let i = 0; i < 6; i++) fr(ctx, x + ((r() * 18) | 0) * 2, y + ((r() * 18) | 0) * 2, 2, 2, th.pdot);
      }
    }
    // 질감: 큰 얼룩, 풀잎/자갈, 부드러운 가장자리 음영
    for (let row = 0; row < map.rows; row++) for (let col = 0; col < map.cols; col++) {
      const t = g2[row][col], x = col * T, y = row * T;
      if (!t.path) {
        ctx.globalAlpha = 0.22; for (let i = 0; i < 2; i++) { const bx = x + 4 + ((r() * 26) | 0), by = y + 4 + ((r() * 26) | 0); ctx.fillStyle = r() < .5 ? th.hi : th.dot; ctx.beginPath(); ctx.ellipse(bx, by, 6 + r() * 6, 4 + r() * 4, 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { const bx = x + 2 + ((r() * 17) | 0) * 2, by = y + 6 + ((r() * 15) | 0) * 2, c = r() < .5 ? th.dot : th.hi; fr(ctx, bx, by, 2, 4, c); fr(ctx, bx + 2, by + 2, 2, 2, c); fr(ctx, bx - 2, by + 2, 2, 2, c); }
      } else {
        for (let i = 0; i < 5; i++) { const bx = x + 2 + ((r() * 17) | 0) * 2, by = y + 2 + ((r() * 17) | 0) * 2; fr(ctx, bx, by, 4, 2, th.pdot); fr(ctx, bx, by + 2, 4, 1, th.edge); }
        ctx.globalAlpha = 0.12; fr(ctx, x, y + T - 6, T, 6, '#000'); ctx.globalAlpha = 0.14; fr(ctx, x, y, T, 4, '#fff'); ctx.globalAlpha = 1;
      }
    }
    for (let row = 0; row < map.rows; row++) for (let col = 0; col < map.cols; col++) {
      const t = g2[row][col]; if (!t.path) continue; const x = col * T, y = row * T;
      const isP = function (c, rr) { return c >= 0 && rr >= 0 && c < map.cols && rr < map.rows ? g2[rr][c].path : (c < 0 || rr < 0 || c >= map.cols || rr >= map.rows) && true; };
      if (row > 0 && !g2[row - 1][col].path) { fr(ctx, x, y, T, 4, th.edge); fr(ctx, x, y + 4, T, 2, th.pdot); }
      if (row < map.rows - 1 && !g2[row + 1][col].path) { fr(ctx, x, y + T - 4, T, 4, th.edge); }
      if (col > 0 && !g2[row][col - 1].path) { fr(ctx, x, y, 4, T, th.edge); fr(ctx, x + 4, y, 2, T, th.pdot); }
      if (col < map.cols - 1 && !g2[row][col + 1].path) { fr(ctx, x + T - 4, y, 4, T, th.edge); }
      void isP;
    }
    for (let row = 0; row < map.rows; row++) for (let col = 0; col < map.cols; col++) {
      const t = g2[row][col], x = col * T, y = row * T; if (t.path) continue;
      if (t.block && BLOCKS[t.block]) BLOCKS[t.block](ctx, x, y); else if (t.deco) decoSmall(ctx, stage.theme, t.deco, x, y, r);
    }
    // 비네트(가장자리를 살짝 어둡게) + 풀밭 위 길가 그림자
    const vg = ctx.createRadialGradient(C.W / 2, C.H / 2, C.H * 0.45, C.W / 2, C.H / 2, C.W * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,20,.28)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, C.W, C.H);
    return cv;
  }

  /* ---------- 투사체 / 이펙트 ---------- */
  function drawProj(ctx, p) {
    const s = p.big ? 1.8 : 1, x = Math.round(p.x), y = Math.round(p.y);
    ctx.globalAlpha = 0.35; ctx.strokeStyle = PTD.TYPES[p.type] ? PTD.TYPES[p.type].c : '#fff'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.globalAlpha = 1;
    switch (p.kind) {
      case 'ember': fr(ctx, x - 5 * s, y - 5 * s, 10 * s, 10 * s, '#f08030'); fr(ctx, x - 3 * s, y - 3 * s, 6 * s, 6 * s, '#f8d030'); fr(ctx, x - 1, y - 1, 2, 2, '#fff'); break;
      case 'bubble': ctx.strokeStyle = '#2a5aa8'; ctx.lineWidth = 2; ctx.fillStyle = '#9ad0ff'; ctx.beginPath(); ctx.arc(x, y, 5 * s, 0, TAU); ctx.fill(); ctx.stroke(); fr(ctx, x - 2 * s, y - 3 * s, 2, 2, '#fff'); break;
      case 'leaf': ctx.save(); ctx.translate(x, y); ctx.rotate(p.ang + p.x * 0.1); fr(ctx, -5 * s, -3 * s, 10 * s, 6 * s, '#48b048'); fr(ctx, -3 * s, -1, 6 * s, 2, '#a0e878'); ctx.restore(); break;
      case 'bolt': ctx.save(); ctx.translate(x, y); ctx.rotate(p.ang); ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-3, -4); ctx.lineTo(1, 3); ctx.lineTo(8, 0); ctx.stroke(); ctx.restore(); break;
      case 'wind': ctx.save(); ctx.translate(x, y); ctx.rotate(p.ang); fr(ctx, -7, -2, 14, 3, '#f0f8ff'); fr(ctx, -3, 2, 8, 2, '#c0d8f0'); ctx.restore(); break;
      case 'sonic': ctx.strokeStyle = '#c070e0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 4 * s, p.ang - 1, p.ang + 1); ctx.stroke(); ctx.beginPath(); ctx.arc(x - 3, y, 7 * s, p.ang - 0.8, p.ang + 0.8); ctx.stroke(); break;
      case 'shadow': ctx.fillStyle = '#5a3a8c'; ctx.beginPath(); ctx.arc(x, y, 6 * s, 0, TAU); ctx.fill(); ctx.fillStyle = '#a070e8'; ctx.beginPath(); ctx.arc(x - 1, y - 1, 3 * s, 0, TAU); ctx.fill(); break;
      case 'psy': ctx.fillStyle = '#f85888'; ctx.beginPath(); ctx.arc(x, y, 5 * s, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffd0e0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 8 * s, 0, TAU); ctx.stroke(); break;
      case 'ice': ctx.save(); ctx.translate(x, y); ctx.rotate(p.ang); fr(ctx, -6, -3, 12, 6, '#98d8e8'); fr(ctx, -2, -5, 6, 10, '#d8f4ff'); ctx.restore(); break;
      case 'dragon': ctx.fillStyle = '#7038f8'; ctx.beginPath(); ctx.arc(x, y, 6 * s, 0, TAU); ctx.fill(); ctx.fillStyle = '#c0a0ff'; ctx.beginPath(); ctx.arc(x, y, 3 * s, 0, TAU); ctx.fill(); break;
      case 'quake': fr(ctx, x - 7, y - 5, 14, 10, '#8a6a3a'); fr(ctx, x - 7, y - 5, 14, 3, '#b08a50'); break;
      case 'rock': fr(ctx, x - 5, y - 5, 10, 10, '#8a827c'); fr(ctx, x - 5, y - 5, 10, 3, '#b0a8a0'); break;
      default: fr(ctx, x - 5, y - 1, 10, 3, '#fff'); fr(ctx, x - 1, y - 5, 3, 10, '#fff'); fr(ctx, x - 2, y - 2, 5, 5, '#f8d030');
    }
  }
  function textFx(ctx, f) {
    const k = f.t / f.life, a = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    ctx.globalAlpha = Math.max(0, a); ctx.font = (f.big ? 'bold 15px ' : f.small ? 'bold 11px ' : 'bold 12px ') + FONT; ctx.textAlign = 'center';
    ctx.lineWidth = 3; ctx.strokeStyle = '#202028'; ctx.lineJoin = 'round'; ctx.strokeText(f.text, Math.round(f.x), Math.round(f.y)); ctx.fillStyle = f.color; ctx.fillText(f.text, Math.round(f.x), Math.round(f.y)); ctx.globalAlpha = 1;
  }
  function drawBall(ctx, x, y, rot) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(rot);
    ctx.fillStyle = '#e84040'; ctx.beginPath(); ctx.arc(0, 0, 8, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#f8f8f8'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#202028'; ctx.fillRect(-8, -1, 16, 2); ctx.strokeStyle = '#202028'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#f8f8f8'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function drawFx(ctx, f) {
    const k = f.t / f.life;
    switch (f.k) {
      case 'txt': textFx(ctx, f); break;
      case 'p': ctx.globalAlpha = 1 - k; fr(ctx, f.x, f.y, f.size, f.size, f.color); ctx.globalAlpha = 1; break;
      case 'ring': ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, f.r0 + (f.r1 - f.r0) * Math.min(1, k * 1.4), 0, TAU); ctx.stroke(); ctx.globalAlpha = (1 - k) * 0.18; ctx.fillStyle = f.color; ctx.fill(); ctx.globalAlpha = 1; break;
      case 'bolt': ctx.globalAlpha = 1 - k; ctx.lineJoin = 'miter';
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? f.color : 'rgba(255,255,255,.9)'; ctx.lineWidth = pass ? 5 : 2; ctx.beginPath();
          for (let i = 0; i < f.pts.length - 1; i++) {
            const a = f.pts[i], b = f.pts[i + 1]; ctx.moveTo(a.x, a.y);
            const n = 4; for (let j = 1; j < n; j++) { const u = j / n, off = Math.sin(a.x * 0.37 + a.y * 0.91 + j * 12.9 + Math.floor(f.t * 40)) * 7; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; ctx.lineTo(a.x + dx * u - dy / d * off, a.y + dy * u + dx / d * off); }
            ctx.lineTo(b.x, b.y);
          }
          ctx.stroke();
        } ctx.globalAlpha = 1; break;
      case 'ball': {
        if (f.t < 0.22) { const u = f.t / 0.22; drawBall(ctx, f.x, f.y - 34 * (1 - u * u), u * 9); }
        else { const u = (f.t - 0.22) / (f.life - 0.22); ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, 6 + u * 26, 0, TAU); ctx.stroke();
          ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const a = i * 1.047 + u, r = 8 + u * 22; ctx.fillRect(Math.round(f.x + Math.cos(a) * r) - 2, Math.round(f.y + Math.sin(a) * r) - 2, 4, 4); } ctx.globalAlpha = 1; }
        break; }
    }
  }

  const Renderer = PTD.Renderer = {
    cache: null, cacheKey: '',
    prepare: function (battle) { Renderer.cache = buildMapCanvas(battle.stage, battle.map); Renderer.cacheKey = battle.stage.id; },

    drawStatus: function (ctx, e, y0, now) {
      let n = 0; const x0 = e.x - 8;
      const dot = function (c) { fr(ctx, x0 + n * 6, y0, 5, 5, c); n++; };
      if (e.burnT > 0) dot('#f08030'); if (e.poisonT > 0) dot('#b050c8'); if (e.slowT > 0) dot('#58b0f0'); if (e.curseT > 0) dot('#6a4aa0');
      if (e.stunT > 0) { const c = e.stunKind === 'freeze' ? '#a8f0ff' : '#ffe84a'; for (let i = 0; i < 2; i++) { const a = now * 8 + i * Math.PI; fr(ctx, e.x + Math.cos(a) * 10 - 2, y0 - 8 + Math.sin(a) * 2, 4, 4, c); } }
    },
    drawEnemy: function (ctx, e, now) {
      const size = 40 * e.scale, boss = e.def.kind === 'boss', hop = e.stunT > 0 ? 0 : Math.abs(Math.sin(e.ph)) * (boss ? 2 : 3);
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + size * 0.3, size * 0.3, size * 0.1, 0, 0, TAU); ctx.fill();
      const spr = e.flash > 0 ? PTD.Sprites.flash(e.def.sprite) : PTD.Sprites.get(e.def.sprite);
      ctx.drawImage(spr, Math.round(e.x - size / 2), Math.round(e.y - size / 2 - 4 - hop), size, size);
      if (e.burnT > 0) { fr(ctx, e.x - 6 + Math.sin(now * 20) * 4, e.y - size * 0.4 - hop, 4, 6, '#f8a030'); fr(ctx, e.x + 4 + Math.cos(now * 17) * 3, e.y - size * 0.3 - hop, 3, 5, '#f8d030'); }
      const bw = boss ? 44 : 26, bx = Math.round(e.x - bw / 2), by = Math.round(e.y - size / 2 - (boss ? 4 : 8)), r = Math.max(0, e.hp / e.maxHp);
      fr(ctx, bx - 1, by - 1, bw + 2, 7, '#202028'); fr(ctx, bx, by, bw, 5, '#503030'); fr(ctx, bx, by, Math.ceil(bw * r), 5, r > 0.5 ? '#58d858' : r > 0.25 ? '#f0c830' : '#e84848'); fr(ctx, bx, by, Math.ceil(bw * r), 1, 'rgba(255,255,255,.4)');
      Renderer.drawStatus(ctx, e, by - 8, now);
    },
    drawTower: function (ctx, t, now) {
      const spr = PTD.Sprites.get(t.sid); let sc = 1, ox = 0, oy = Math.round(Math.sin(now * 3 + t.uid) * 1.2), alpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(t.x, t.y + 15, 14, 5, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = PTD.TYPES[t.sp.type].c; ctx.lineWidth = 2; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(t.x, t.y + 15, 16, 6, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
      if (t.spawnT > 0 && t.tier === 0 && now - 0 >= 0) { const k = 1 - Math.max(0, t.spawnT) / 0.5; const kk = Math.max(0, (k - 0.35) / 0.65); sc = kk <= 0 ? 0 : 1 + 0.35 * Math.sin(kk * Math.PI) * (1 - kk) * 2; alpha = Math.min(1, kk * 2); }
      if (t.anim > 0) { const k = t.anim / 0.16; ox = Math.cos(t.facing) * k * 5; oy += Math.sin(t.facing) * k * 4; sc *= 1 + 0.1 * k; }
      const w = Math.round(40 * sc);
      ctx.globalAlpha = alpha; ctx.drawImage(t.anim > 0.11 ? PTD.Sprites.flash(t.sid) : spr, Math.round(t.x - w / 2 + ox), Math.round(t.y - w / 2 - 4 + oy), w, w); ctx.globalAlpha = 1;
      for (let i = 0; i < t.tier; i++) { fr(ctx, t.x - 10 + i * 7, t.y + 17, 6, 6, '#202028'); fr(ctx, t.x - 9 + i * 7, t.y + 18, 4, 4, '#f8d838'); }
    },
    rangeCircle: function (ctx, x, y, r, ok) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = ok === false ? 'rgba(255,80,80,.14)' : 'rgba(255,255,255,.16)'; ctx.fill();
      ctx.strokeStyle = ok === false ? 'rgba(255,120,120,.9)' : 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
    },

    /** view: {selSlot, hover:{c,r}|null, selTower, pulse} */
    draw: function (ctx, b, view, now) {
      if (Renderer.cacheKey !== b.stage.id || !Renderer.cache) Renderer.prepare(b);
      ctx.imageSmoothingEnabled = false; ctx.save();
      if (b.shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * 8 * Math.min(1, b.shake * 3)), Math.round((Math.random() - 0.5) * 6 * Math.min(1, b.shake * 3)));
      ctx.drawImage(Renderer.cache, 0, 0);
      Renderer.drawMarkers(ctx, b, now);

      const placing = view.selSlot != null && b.team[view.selSlot];
      if (placing) {
        const a = 0.12 + 0.07 * Math.sin(now * 5);
        for (let r = 0; r < b.map.rows; r++) for (let c = 0; c < b.map.cols; c++) if (b.canPlaceAt(c, r)) { ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.fillRect(c * T + 2, r * T + 2, T - 4, T - 4); }
      }
      if (view.selTower && b.towers.indexOf(view.selTower) >= 0) {
        const t = view.selTower; Renderer.rangeCircle(ctx, t.x, t.y, t.rangePx);
        ctx.strokeStyle = '#ffe060'; ctx.lineWidth = 2; ctx.strokeRect(t.col * T + 2, t.row * T + 2, T - 4, T - 4);
      }
      // 엔티티 (아래쪽일수록 앞에 그린다)
      const list = []; for (const t of b.towers) list.push({ y: t.y, t: t }); for (const e of b.enemies) if (!e.dead) list.push({ y: e.y, e: e });
      list.sort(function (a, c) { return a.y - c.y; });
      for (const it of list) { if (it.t) Renderer.drawTower(ctx, it.t, now); else Renderer.drawEnemy(ctx, it.e, now); }
      for (const p of b.projs) drawProj(ctx, p);
      for (const f of b.fx) drawFx(ctx, f);
      // 배치 미리보기
      if (placing && (view.target || view.hover)) {
        const h = view.target || view.hover, ok = b.canPlaceAt(h.c, h.r), s = b.team[view.selSlot], sp = PTD.SPECIES[s.sid];
        const st = PTD.Game.calcStats(s.sid, s.lv, s.star, 0), x = (h.c + 0.5) * T, y = (h.r + 0.5) * T;
        Renderer.rangeCircle(ctx, x, y, st.range * T, ok);
        if (sp.atkType === 'splash' && sp.radius) { ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#ff9a3d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + st.range * T * 0.6, y, sp.radius * 0.5, 0, 6.3); ctx.stroke(); ctx.restore(); }
        ctx.globalAlpha = ok ? 0.7 : 0.35; ctx.drawImage(PTD.Sprites.get(s.sid), x - 20, y - 24, 40, 40); ctx.globalAlpha = 1;
        ctx.strokeStyle = ok ? '#a8ffa8' : '#ff7070'; ctx.lineWidth = 2; ctx.strokeRect(h.c * T + 2, h.r * T + 2, T - 4, T - 4); void sp;
      }
      ctx.restore();
      Renderer.drawBossBar(ctx, b);
    },
    drawMarkers: function (ctx, b, now) {
      const m = b.map, p0 = m.pts[0], p1 = m.pts[1], dx = Math.sign(p1.x - p0.x), dy = Math.sign(p1.y - p0.y);
      const ex = Math.min(C.W - 20, Math.max(20, p0.x + dx * T)), ey = Math.min(C.H - 20, Math.max(20, p0.y + dy * T));
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.atan2(dy, dx)); ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (let i = 0; i < 2; i++) { const o = ((now * 18 + i * 10) % 20) - 8; ctx.beginPath(); ctx.moveTo(o - 5, -8); ctx.lineTo(o + 5, 0); ctx.lineTo(o - 5, 8); ctx.lineTo(o - 1, 0); ctx.fill(); }
      ctx.restore();
      const pl = m.pts[m.pts.length - 1], gx = Math.min(C.W - 20, Math.max(20, pl.x)), gy = Math.min(C.H - 20, Math.max(20, pl.y));
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(now * 4); ctx.strokeStyle = '#ff5050'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx, gy, 14 + Math.sin(now * 4) * 2, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
      drawBall(ctx, gx, gy, 0);
    },
    drawBossBar: function (ctx, b) {
      let boss = null; for (const e of b.enemies) if (!e.dead && e.def.kind === 'boss') { boss = e; break; } if (!boss) return;
      const w = 220, x = (C.W - w) / 2, y = 6, r = Math.max(0, boss.hp / boss.maxHp);
      ctx.fillStyle = 'rgba(32,32,40,.85)'; ctx.fillRect(x - 4, y - 2, w + 8, 22);
      ctx.font = 'bold 11px ' + FONT; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd84a'; ctx.fillText('BOSS ' + boss.def.name, x, y + 9);
      fr(ctx, x, y + 12, w, 5, '#503030'); fr(ctx, x, y + 12, Math.ceil(w * r), 5, '#e84848');
    },

    /** 스테이지 선택 카드용 지도 미리보기 */
    mapPreview: function (canvas, stage) {
      try {
        const b = { stage: stage }; const map = PTD.buildMap(stage); const cv = buildMapCanvas(stage, map);
        canvas.width = C.W; canvas.height = C.H; const x = canvas.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(cv, 0, 0); void b;
      } catch (e) { if (g.console) { console.error("mapPreview", e); if (g.PTD_DEBUG) g.PTD_DEBUG(e); } }
    },

    /** 타이틀 배경: 하늘, 구름, 언덕, 걸어 다니는 포켓몬 */
    drawTitle: function (ctx, w, h, now) {
      ctx.imageSmoothingEnabled = false;
      const bands = ['#58b8f8', '#68c4f8', '#78d0f8', '#90daf8', '#a8e4fa', '#c0eefa']; const bh = Math.ceil(h * 0.62 / bands.length);
      bands.forEach(function (c, i) { fr(ctx, 0, i * bh, w, bh + 1, c); });
      const clouds = [[30, 20, 1], [120, 38, 0.7], [210, 14, 1.2], [290, 44, 0.8]];
      clouds.forEach(function (c) { const x = ((c[0] + now * 6 * c[2]) % (w + 80)) - 40, y = c[1]; ctx.fillStyle = '#fff'; fr(ctx, x, y + 4, 40, 8, '#fff'); fr(ctx, x + 6, y, 24, 6, '#fff'); fr(ctx, x + 10, y + 12, 24, 2, '#dcecf8'); });
      // 먼 언덕 / 가까운 언덕
      ctx.fillStyle = '#58a848'; for (let x = 0; x < w; x += 4) { const y = h * 0.58 - Math.round(Math.sin(x * 0.03) * 8 + Math.sin(x * 0.011) * 10); ctx.fillRect(x, y, 4, h - y); }
      ctx.fillStyle = '#78c850'; for (let x = 0; x < w; x += 4) { const y = h * 0.72 - Math.round(Math.sin(x * 0.05 + 1) * 5); ctx.fillRect(x, y, 4, h - y); }
      ctx.fillStyle = '#e0c890'; ctx.fillRect(0, h * 0.86, w, h * 0.06);
      ctx.fillStyle = '#68b840'; for (let x = 0; x < w; x += 12) ctx.fillRect(x + ((x * 7) % 5), h * 0.74 + ((x * 13) % 9), 2, 4);
      const crew = ['charmander', 'pikachu', 'squirtle', 'eevee', 'bulbasaur', 'gengar'];
      crew.forEach(function (id, i) {
        const sp = 26 + i * 4, x = ((now * sp + i * 70) % (w + 60)) - 30, y = h * 0.86 - 22 - Math.abs(Math.sin(now * 6 + i)) * 3;
        ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(Math.round(x), Math.round(h * 0.86 + 2), 20, 3);
        ctx.drawImage(PTD.Sprites.get(id), Math.round(x), Math.round(y), 24, 24);
      });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
