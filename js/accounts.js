/* ============================================================
   accounts.js - 기기 내 계정 시스템
   - 닉네임 + (선택) 비밀번호로 계정을 여러 개 만들고, 계정마다 저장 데이터를 따로 씁니다.
   - 비밀번호는 해시로만 저장됩니다. (서버가 없는 로컬 계정이라 보안용이 아닌 "실수 방지용"입니다)
   - 다른 기기로 옮길 때는 설정의 내보내기/가져오기를 사용하세요.
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD, C = PTD.CFG, KEY = 'ptd_accounts_v1', LEGACY = C.SAVE_KEY;
  let mem = null;
  function load() { try { const s = g.localStorage.getItem(KEY); return s ? JSON.parse(s) : { list: [], cur: null }; } catch (e) { return mem || { list: [], cur: null }; } }
  function store(d) { mem = d; try { g.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ignore */ } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hasLegacy() { try { return !!g.localStorage.getItem(LEGACY); } catch (e) { return false; } }

  function hash(pw, salt) {
    const s = salt + '|' + pw;
    if (g.crypto && g.crypto.subtle && g.TextEncoder) {
      return g.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
    }
    let h1 = 0x811c9dc5, h2 = 5381; for (let i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619); h2 = (h2 * 33) ^ s.charCodeAt(i); }
    return Promise.resolve('f' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16));
  }
  const rid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };

  const A = PTD.Accounts = {
    current: null,
    data: load,
    useKey: function (acc) { A.current = acc; C.SAVE_KEY = acc ? 'ptd_save_a_' + acc.id : LEGACY; },
    name: function () { return A.current ? A.current.name : '게스트'; },
    login: function (acc) { const d = load(); d.cur = acc ? acc.id : 'guest'; store(d); g.location.reload(); },
    logout: function () { const d = load(); d.cur = null; store(d); g.location.reload(); },
    /** 부팅 시 호출: 로그인 상태면 바로 cb, 아니면 로그인 화면 */
    ready: function (cb) {
      const d = load(), cur = d.cur === 'guest' ? null : d.list.filter(function (a) { return a.id === d.cur; })[0];
      if (d.cur === 'guest') { A.useKey(null); cb(); return; }
      if (cur) { A.useKey(cur); cb(); return; }
      if (!d.list.length && !hasLegacy()) { /* 완전 처음: 로그인 화면에서 계정 만들기 안내 */ }
      screen(d, cb);
    }
  };

  /* ---------- 로그인 화면 ---------- */
  function screen(d, cb) {
    const root = document.createElement('div'); root.id = 'acctScreen'; root.className = 'acct';
    document.body.appendChild(root);
    const done = function () { root.remove(); cb(); };
    function listView(msg) {
      d = load();
      root.innerHTML = '<div class="win acctbox"><div class="logo"><span class="l1">포켓몬</span><span class="l2">타워 디펜스</span></div><h3>로그인</h3>' + (msg ? '<p class="err">' + esc(msg) + '</p>' : '') +
        '<div class="acctlist">' + d.list.map(function (a) { return '<button class="btn acctitem" data-id="' + a.id + '">' + esc(a.name) + (a.hash ? ' <i class="lockmini"></i>' : '') + '</button>'; }).join('') + '</div>' +
        '<div class="btncol"><button class="btn red" data-a="new">새 계정 만들기</button>' + (hasLegacy() || !d.list.length ? '<button class="btn" data-a="guest">' + (hasLegacy() ? '게스트로 계속 (기존 데이터)' : '게스트로 시작') + '</button>' : '') + '</div></div>';
    }
    function newView(msg) {
      root.innerHTML = '<div class="win acctbox"><h3>새 계정</h3>' + (msg ? '<p class="err">' + esc(msg) + '</p>' : '') +
        '<label>닉네임 (2~10자)<input id="aName" maxlength="10" autocomplete="off"></label><label>비밀번호 (선택, 4자 이상)<input id="aPw" type="password" maxlength="30" autocomplete="new-password"></label>' +
        (hasLegacy() ? '<label class="chk"><input id="aLegacy" type="checkbox" checked> 이 기기의 기존 게스트 데이터를 이 계정으로 가져오기</label>' : '') +
        '<div class="btncol"><button class="btn red" data-a="create">만들기</button><button class="btn" data-a="back">뒤로</button></div></div>';
    }
    function pwView(acc, msg) {
      root.innerHTML = '<div class="win acctbox"><h3>' + esc(acc.name) + '</h3>' + (msg ? '<p class="err">' + esc(msg) + '</p>' : '') + '<label>비밀번호<input id="aPw" type="password" maxlength="30" autocomplete="current-password"></label>' +
        '<div class="btncol"><button class="btn red" data-a="pw" data-id="' + acc.id + '">로그인</button><button class="btn" data-a="back">뒤로</button></div></div>';
      const i = root.querySelector('#aPw'); i && i.focus();
    }
    root.addEventListener('click', function (e) {
      const it = e.target.closest('.acctitem'), b = e.target.closest('[data-a]');
      if (it) { const acc = load().list.filter(function (a) { return a.id === it.dataset.id; })[0]; if (!acc) return; if (acc.hash) pwView(acc); else { A.useKey(acc); const dd = load(); dd.cur = acc.id; store(dd); done(); } return; }
      if (!b) return; const act = b.dataset.a;
      if (act === 'back') listView();
      else if (act === 'new') newView();
      else if (act === 'guest') { const dd = load(); dd.cur = 'guest'; store(dd); A.useKey(null); done(); }
      else if (act === 'pw') {
        const dd = load(), acc = dd.list.filter(function (a) { return a.id === b.dataset.id; })[0], pw = root.querySelector('#aPw').value;
        hash(pw, acc.salt).then(function (h) { if (h !== acc.hash) { pwView(acc, '비밀번호가 맞지 않아요.'); return; } A.useKey(acc); dd.cur = acc.id; store(dd); done(); });
      } else if (act === 'create') {
        const name = root.querySelector('#aName').value.trim(), pw = root.querySelector('#aPw').value, leg = root.querySelector('#aLegacy');
        const dd = load();
        if (name.length < 2 || name.length > 10) { newView('닉네임은 2~10자로 입력하세요.'); root.querySelector('#aName').value = name; return; }
        if (dd.list.some(function (a) { return a.name === name; })) { newView('이미 있는 닉네임이에요.'); return; }
        if (pw && pw.length < 4) { newView('비밀번호는 4자 이상이어야 해요.'); return; }
        const acc = { id: rid(), name: name, salt: rid(), hash: '' };
        const fin = function () {
          try { if (leg && leg.checked) { const raw = g.localStorage.getItem(LEGACY); if (raw) g.localStorage.setItem('ptd_save_a_' + acc.id, raw); } } catch (er) { /* ignore */ }
          dd.list.push(acc); dd.cur = acc.id; store(dd); A.useKey(acc); done();
        };
        if (pw) hash(pw, acc.salt).then(function (h) { acc.hash = h; fin(); }); else fin();
      }
    });
    if (d.list.length) listView(); else newView();
    if (!d.list.length && !hasLegacy()) { /* 처음 방문자: 바로 계정 만들기 */ }
  }

  /* ---------- 설정/타이틀 연동 ---------- */
  A.chip = function () { return '<span class="acctchip">👤 ' + esc(A.name()) + '</span>'; };
  const UIh = PTD.UI && PTD.UI.handlers;
  if (UIh) {
    UIh.alogout = function () { PTD.UI.confirm('로그아웃 할까요? (진행 상황은 자동 저장되어 있어요)', function () { PTD.Save.flush(); A.logout(); }, { yes: '로그아웃' }); };
    UIh.apw = function () {
      if (!A.current) { PTD.UI.toast('게스트는 비밀번호가 없어요. 계정을 만들어 주세요.', true); return; }
      PTD.UI.modal('<h3>비밀번호 변경</h3><div class="acctform"><label>새 비밀번호 (비우면 해제)<input id="npw" type="password" maxlength="30"></label></div><div class="btnrow"><button class="btn red" data-act="apwok">변경</button><button class="btn" data-act="mclose">취소</button></div>', 'small');
    };
    UIh.apwok = function () {
      const pw = document.getElementById('npw').value; if (pw && pw.length < 4) { PTD.UI.toast('4자 이상이어야 해요.', true); return; }
      const d = load(), acc = d.list.filter(function (a) { return a.id === A.current.id; })[0]; if (!acc) return;
      const fin = function (h) { acc.hash = h; store(d); A.current = acc; PTD.UI.closeAll(); PTD.UI.toast(h ? '비밀번호를 바꿨어요.' : '비밀번호를 해제했어요.'); };
      if (pw) hash(pw, acc.salt).then(fin); else fin('');
    };
    UIh.adel = function () {
      if (!A.current) { PTD.UI.toast('게스트 데이터는 설정의 초기화로 지울 수 있어요.', true); return; }
      PTD.UI.confirm('"' + A.current.name + '" 계정과 저장 데이터를 완전히 삭제할까요?', function () {
        const d = load(), id = A.current.id; d.list = d.list.filter(function (a) { return a.id !== id; }); d.cur = null; store(d);
        PTD.Save.flush = function () { }; PTD.Save.commit = function () { };
        try { g.localStorage.removeItem('ptd_save_a_' + id); } catch (e) { /* ignore */ } g.location.reload();
      }, { yes: '삭제' });
    };
  }
})(window);
