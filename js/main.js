/* ============================================================
   main.js - 시작점: 저장 불러오기 -> 초기화 -> 프레임 루프
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD;
  let errCount = 0;

  function boot() { if (PTD.Accounts) PTD.Accounts.ready(start); else start(); }
  function start() {
    try {
      PTD.Save.load();
      PTD.Sprites.initIcons();
      PTD.Sound.config(PTD.Save.data.settings);
      PTD.UI.init();
      PTD.UI.go('title');
    } catch (e) {
      if (g.console) console.error(e);
      document.body.insertAdjacentHTML('beforeend', '<div class="fatal">게임을 시작하지 못했습니다.<br>페이지를 새로고침 해 주세요.</div>');
      return;
    }
    // 브라우저 정책: 첫 터치/클릭 이후에 소리 허용
    const unlock = function () { PTD.Sound.unlock(); if (PTD.Save.data.settings.music) PTD.Sound.music(PTD.UI.musicName || 'menu'); g.removeEventListener('pointerdown', unlock); g.removeEventListener('keydown', unlock); };
    g.addEventListener('pointerdown', unlock); g.addEventListener('keydown', unlock);

    const loop = function (now) {
      try { PTD.UI.frame(now); } catch (e) {
        errCount++; if (g.console && errCount < 5) console.error(e);
        if (errCount === 20) PTD.UI.toast('오류가 반복되고 있어요. 새로고침을 권장합니다.', true);
      }
      g.requestAnimationFrame(loop);
    };
    g.requestAnimationFrame(loop);
    g.addEventListener('error', function () { /* 치명적이지 않은 오류는 게임을 멈추지 않는다 */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
