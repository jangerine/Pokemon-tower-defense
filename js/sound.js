/* ============================================================
   sound.js - WebAudio 8비트 효과음 / 배경음 (파일 없이 합성)
   브라우저 정책상 첫 터치/클릭 이후에 소리가 켜집니다.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD;
  let ctx = null, master = null, musicOn = false, seqTimer = null, step = 0, track = 'menu', lastShot = 0, lastHit = 0;
  const S = { sound: true, music: true, vol: 0.6 };

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    try { const AC = g.AudioContext || g.webkitAudioContext; if (!AC) return null; ctx = new AC(); master = ctx.createGain(); master.gain.value = S.vol * 0.5; master.connect(ctx.destination); } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(f, d, type, vol, slide, when, bus) {
    if (!ensure()) return;
    try {
      const t0 = ctx.currentTime + (when || 0), o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = type || 'square'; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + d);
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(gn); gn.connect(bus || master); o.start(t0); o.stop(t0 + d + 0.02);
    } catch (e) { /* 소리 오류는 무시 */ }
  }
  function noise(d, vol) {
    if (!ensure()) return;
    try {
      const n = Math.floor(ctx.sampleRate * d), buf = ctx.createBuffer(1, n, ctx.sampleRate), data = buf.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ctx.createBufferSource(), gn = ctx.createGain(); s.buffer = buf; gn.gain.value = vol || 0.2; s.connect(gn); gn.connect(master); s.start();
    } catch (e) { /* ignore */ }
  }
  const FX = {
    click: function () { tone(660, 0.05, 'square', 0.12); },
    back: function () { tone(440, 0.06, 'square', 0.12, 330); },
    error: function () { tone(160, 0.14, 'sawtooth', 0.14, 110); },
    place: function () { tone(330, 0.07, 'square', 0.16); tone(660, 0.09, 'square', 0.14, 0, 0.06); },
    upgrade: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.09, 'square', 0.14, 0, i * 0.06); }); },
    sell: function () { tone(500, 0.08, 'triangle', 0.16, 250); },
    shot: function () { const n = performance.now(); if (n - lastShot < 55) return; lastShot = n; tone(780 + Math.random() * 160, 0.05, 'square', 0.05, 420); },
    hit: function () { const n = performance.now(); if (n - lastHit < 45) return; lastHit = n; tone(180, 0.05, 'square', 0.07, 100); },
    kill: function () { tone(520, 0.06, 'square', 0.09, 880); },
    coin: function () { tone(988, 0.04, 'square', 0.08); tone(1319, 0.08, 'square', 0.08, 0, 0.04); },
    leak: function () { tone(220, 0.25, 'sawtooth', 0.2, 80); noise(0.12, 0.1); },
    wave: function () { [392, 494, 587].forEach(function (f, i) { tone(f, 0.1, 'square', 0.14, 0, i * 0.08); }); },
    boss: function () { tone(110, 0.5, 'sawtooth', 0.22, 70); tone(104, 0.5, 'square', 0.12, 60, 0.05); },
    special: function () { tone(300, 0.3, 'sawtooth', 0.15, 900); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.16, 'square', 0.16, 0, i * 0.12); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.2, 0, i * 0.2); }); },
    gachaShake: function () { tone(200, 0.08, 'square', 0.14, 140); noise(0.06, 0.08); },
    gachaOpen: function () { tone(400, 0.4, 'sawtooth', 0.12, 1600); },
    reveal0: function () { tone(660, 0.12, 'square', 0.14); },
    reveal1: function () { tone(660, 0.1, 'square', 0.14); tone(880, 0.14, 'square', 0.14, 0, 0.1); },
    reveal2: function () { [660, 880, 1100].forEach(function (f, i) { tone(f, 0.12, 'square', 0.16, 0, i * 0.09); }); },
    reveal3: function () { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0.18, 'square', 0.18, 0, i * 0.1); tone(f / 2, 0.18, 'triangle', 0.12, 0, i * 0.1); }); },
    levelup: function () { [440, 554, 659, 880].forEach(function (f, i) { tone(f, 0.08, 'square', 0.14, 0, i * 0.05); }); },
    evolve: function () { for (let i = 0; i < 10; i++) tone(300 + i * 90, 0.1, 'square', 0.12, 0, i * 0.07); tone(1318, 0.5, 'square', 0.16, 0, 0.8); }
  };

  /* 아주 단순한 8비트 BGM (lead + bass) */
  const TRACKS = {
    menu: { bpm: 108, lead: [523, 0, 659, 0, 784, 0, 659, 0, 587, 0, 698, 0, 880, 0, 698, 0, 523, 0, 659, 0, 784, 0, 1047, 0, 784, 0, 659, 0, 587, 0, 0, 0], bass: [131, 0, 0, 0, 175, 0, 0, 0, 147, 0, 0, 0, 196, 0, 0, 0] },
    battle: { bpm: 150, lead: [659, 659, 0, 659, 0, 523, 659, 0, 784, 0, 0, 0, 392, 0, 0, 0, 523, 0, 0, 392, 0, 0, 330, 0, 0, 440, 0, 494, 0, 466, 440, 0], bass: [131, 131, 196, 196, 175, 175, 196, 196, 131, 131, 196, 196, 147, 147, 196, 196] }
  };
  function tick() {
    if (!musicOn || !S.music || !S.sound || !ctx) return;
    const tr = TRACKS[track], len = tr.lead.length, spd = 60 / tr.bpm / 2;
    const f = tr.lead[step % len]; if (f) tone(f, spd * 0.9, 'square', 0.045);
    if (step % 2 === 0) { const b = tr.bass[(step / 2) % tr.bass.length]; if (b) tone(b, spd * 1.8, 'triangle', 0.09); }
    step++;
  }
  const Sound = PTD.Sound = {
    config: function (s) { S.sound = s.sound !== false; S.music = s.music !== false; S.vol = typeof s.vol === 'number' ? s.vol : 0.6; if (master) master.gain.value = S.vol * 0.5; if (!S.sound || !S.music) Sound.stop(); },
    unlock: function () { ensure(); },
    play: function (name) { if (!S.sound) return; const f = FX[name]; if (f) { try { f(); } catch (e) { /* ignore */ } } },
    music: function (name) {
      track = name || 'menu'; step = 0; musicOn = true; if (seqTimer) clearInterval(seqTimer);
      const spd = 60 / TRACKS[track].bpm / 2 * 1000; seqTimer = setInterval(tick, spd);
    },
    stop: function () { musicOn = false; if (seqTimer) { clearInterval(seqTimer); seqTimer = null; } },
    resumeMusic: function () { if (S.music && S.sound && !seqTimer && musicOn === false && track) Sound.music(track); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
