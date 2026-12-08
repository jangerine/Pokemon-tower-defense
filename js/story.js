/* ============================================================
   story.js - 오리지널 스토리 + 대화창(타자기 연출)
   장면 형식: [말하는 이, 초상화 id, 대사]   (초상화가 null이면 나레이션)
   키: prologue / s1pre ~ s9pre / s1post ~ s9post / epilogue
   ============================================================ */
(function (g) {
  'use strict';
  const PTD = g.PTD;
  const P = 'h_player', PR = 'h_prof', HA = 'h_haram', SY = 'h_sys';
  const ME = '나', DR = '한결 박사', RV = '하람';

  const T = PTD.STORY = {
    prologue: [
      ['', null, '요즘 관동지방이 이상하다.'],
      ['', null, '야생 포켓몬들이 무언가에 홀린 듯, 도시를 향해 줄지어 행진하고 있다.'],
      [DR, PR, '왔구나! 기다리고 있었단다. 이걸 보렴. 포켓몬들이 보랏빛 "신호"에 이끌려 움직이고 있어.'],
      [DR, PR, '신호는 점점 강해지고 있다. 이대로면 각 도시의 체육관부터 무너질 거야.'],
      [RV, HA, '흥, 박사님은 걱정이 많으시네요. 제가 먼저 신호의 정체를 밝혀내겠어요. 너는 구경이나 하라고!'],
      [DR, PR, '하람, 혼자 가는 건 위험하다… 얘들아, 내 부탁이다. 체육관 관장들과 힘을 합쳐 도시를 지켜 주렴.'],
      [DR, PR, '관장들의 포켓몬이 신호에 조종당하고 있을지도 몰라. 그들을 쓰러뜨리는 게 아니라 "깨워" 주는 거란다.'],
      [ME, P, '알겠습니다, 박사님. 첫 번째 목적지는 회색시티예요!']
    ],

    s1pre: [
      ['', null, '회색시티. 암석으로 둘러싸인 이 도시의 체육관 앞에 야생 포켓몬들이 몰려들고 있다.'],
      ['웅', 'h_l1', '왔구나, 도전자! 하지만 지금은 시합할 때가 아니야. 내 롱스톤이 이상해졌어.'],
      ['웅', 'h_l1', '보랏빛 빛이 눈에 어른거리더니 문지기처럼 길을 막고 서 있다고. 부탁이다, 녀석을 멈춰 줘!']
    ],
    s1post: [
      ['웅', 'h_l1', '롱스톤이 정신을 차렸어! 으하하, 고맙다. 이건 그레이배지야.'],
      ['웅', 'h_l1', '이 배지… 쥐어 보니 이상하게 따뜻해. 신호를 가라앉히는 "공명석"의 조각이로군.'],
      ['웅', 'h_l1', '관장들의 배지를 전부 모으면 어떤 문이 열릴지도 몰라. 다음은 블루시티로 가 봐!']
    ],

    s2pre: [
      ['', null, '블루시티. 바다 쪽에서 밀려드는 포켓몬 무리가 해안 도로를 가득 메웠다.'],
      ['이슬', 'h_l2', '어서 와! 나는 블루 체육관 관장 이슬이야. 파도가 심상치 않다 했더니, 이게 다 그 보랏빛 신호 때문이었구나.'],
      ['이슬', 'h_l2', '내 아쿠스타가 눈을 못 뜨고 있어. 별 모양 핵이 계속 보랏빛으로 깜빡여…!']
    ],
    s2post: [
      ['이슬', 'h_l2', '아쿠스타의 핵이 원래 색으로 돌아왔어! 정말 고마워. 블루배지를 받아 줘.'],
      ['이슬', 'h_l2', '그런데 이상해. 신호는 이 근방이 아니라 아주 먼 곳, 동쪽 바다 건너에서 오는 것 같았어.'],
      ['이슬', 'h_l2', '아주… 외로운 소리처럼 들렸단 말이지. 신기하지?']
    ],

    s3pre: [
      ['', null, '갈색시티. 발전소에서 불꽃이 튀고, 도시의 전등이 일제히 깜빡인다.'],
      ['마티스', 'h_l3', '헤이, 꼬마! 전기 불꽃이 멋대로 날뛰고 있어! 내 라이츄가 보랏빛 번개를 마구 쏘아 대잖아!'],
      ['마티스', 'h_l3', '전쟁터에서도 이런 건 못 봤다. 도와줘, 이대로면 도시 전체가 정전이라고!']
    ],
    s3post: [
      ['마티스', 'h_l3', '라이츄가 얌전해졌어! 고맙다, 오렌지배지는 네 거다!'],
      ['마티스', 'h_l3', '하나 알려 주지. 번개가 칠 때 노이즈 속에 말소리가 섞여 있었어.'],
      ['마티스', 'h_l3', '"…누구 없어요…?" 라고, 분명히 들렸다. 신호는 누군가의 목소리야.'],
      [RV, HA, '(멀리서) …그 목소리, 나도 들었어. 하지만 난 네 도움 따윈 필요 없다구!']
    ],

    s4pre: [
      ['', null, '무지개시티. 꽃밭 사이로 달콤한 향기가 번지고, 포켓몬들이 멍하니 줄지어 서 있다.'],
      ['민화', 'h_l4', '어머, 손님이 오셨네요. 죄송해요, 지금 온실의 꽃들이 모두 졸고 있답니다.'],
      ['민화', 'h_l4', '제 라플레시아가 신호에 취해 꽃가루를 퍼뜨리고 있어요. 이대로면 도시 전체가 잠들어 버릴 거예요.']
    ],
    s4post: [
      ['민화', 'h_l4', '꽃가루가 걷혔네요. 레인보배지를 드릴게요. 정말 고마워요.'],
      ['민화', 'h_l4', '꽃들이 속삭이더군요. "신호의 주인은 나쁜 마음이 없어. 단지 너무 오래 혼자였을 뿐이야."'],
      ['민화', 'h_l4', '그 아이가 누구든, 부디 힘으로만 다루지 말아 주세요.']
    ],

    s5pre: [
      ['', null, '연분홍시티. 안개 낀 거리에 독가스 냄새가 감돈다.'],
      ['도기', 'h_l5', '…기척을 숨겼는데도 알아보다니. 대단하군. 허나 내 또도가스는 신호에 먹혀 날뛰고 있다.'],
      ['도기', 'h_l5', '닌자의 이름을 걸고 부탁하마. 녀석의 독안개를 걷어 다오!']
    ],
    s5post: [
      ['도기', 'h_l5', '훌륭하다. 핑크배지는 네 것이다.'],
      ['도기', 'h_l5', '밤새 안개 속에서 들은 것이 있다. 신호가 가장 강한 곳은… 쌍둥이섬이다.'],
      ['도기', 'h_l5', '오래전 그곳에 "M-2"라는 이름의 비밀 연구가 있었다지. 박사님께 전해라.']
    ],

    s6pre: [
      ['', null, '노랑시티. 건물 사이로 숟가락 모양 그림자들이 허공에 떠 있다.'],
      ['초련', 'h_l6', '…당신이 올 줄 알고 있었어. 내 후딘이 하루 종일 같은 말을 되뇌고 있거든.'],
      ['초련', 'h_l6', '"찾아와 줘, 찾아와 줘…" 후딘의 염동력은 이미 신호에게 빼앗겼어. 당신의 힘으로 되찾아 줘.']
    ],
    s6post: [
      ['초련', 'h_l6', '…고마워. 골드배지를 받아. 후딘이 마침내 편히 잠들었어.'],
      ['초련', 'h_l6', '신호 속에서 영상이 보였어. 유리 캡슐 안에 홀로 떠 있는 보랏빛 포켓몬.'],
      ['초련', 'h_l6', '그 아이는 싸우려는 게 아니야. 누군가 와서 이름을 불러 주길 기다리는 거야.']
    ],

    s7pre: [
      ['', null, '쌍둥이섬. 얼어붙은 동굴 위로 화산이 불을 뿜는 외딴 섬이다.'],
      ['강연', 'h_l7', '허허, 폐허가 된 연구소를 찾아온 손님이 있었군! 이곳에 쓰던 연구 기록이 남아 있네.'],
      ['강연', 'h_l7', '"M-2 프로젝트: 완벽한 포켓몬을 만든다." …하지만 실험체는 외로움을 견디지 못했지. 내 윈디도 그 목소리에 끌려 폭주하고 있어!']
    ],
    s7post: [
      ['강연', 'h_l7', '으하하, 윈디가 돌아왔네! 크림슨배지를 가져가게.'],
      ['강연', 'h_l7', '기록의 마지막 줄은 이랬네. "실험체는 도망쳤다. 신호만을 남기고."'],
      ['강연', 'h_l7', '그 신호가 지금 관동을 뒤덮고 있는 걸세. 마지막 체육관은 상록시티일세. 서둘러!']
    ],

    s8pre: [
      ['', null, '상록시티. 마지막 체육관이 있는 곳. 대지가 신호에 맞춰 낮게 울리고 있다.'],
      ['비주기', 'h_l8', '여기까지 오다니, 대단하군. 하지만 나 역시 신호에 마음이 흔들렸다.'],
      ['비주기', 'h_l8', '"모두 모여라." 그 목소리가 머릿속에서 떠나질 않아. 내 코뿌리를 이끄는 건 내 의지가 아니다.'],
      ['비주기', 'h_l8', '나를… 아니, 코뿌리를 멈춰 줘. 이 땅을 지킬 수 있도록!']
    ],
    s8post: [
      ['비주기', 'h_l8', '…끝났군. 마지막 그린배지는 네 것이다.'],
      ['', null, '여덟 개의 배지가 한데 모이자, 공명석 조각들이 서로 공명하며 빛을 뿜기 시작했다.'],
      ['비주기', 'h_l8', '챔피언 로드의 문이 열린다. 신호의 주인은 그 끝에 있다.'],
      [DR, PR, '(통신) 여덟 개의 배지가 열쇠였구나! 가 보렴. 그 아이를 만나서, 이름을 불러 주고 오렴.']
    ],

    s9pre: [
      ['', null, '챔피언 로드 끝. 보랏빛 안개 속에서 거대한 그림자가 천천히 몸을 일으킨다.'],
      ['???', SY, '…누구야. 왜 왔어. 모두들 나를 무서워해서 도망갔는데.'],
      ['뮤츠', 'mewtwo', '나는 만들어졌다. 이유도 모른 채. 부르면 누군가 올 줄 알았는데, 모두 싸우러만 왔다.'],
      ['뮤츠', 'mewtwo', '그렇다면… 힘으로 대답해 주지. 내 신호를 막을 수 있다면, 그때 믿어 보겠다!'],
      [ME, P, '(여기서 물러서지 않아. 이 아이의 외침에 제대로 대답해 주자!)']
    ],
    s9post: [
      ['뮤츠', 'mewtwo', '…졌다. 그런데 이상하군. 화가 나지 않아.'],
      ['뮤츠', 'mewtwo', '너는 나를 괴물이 아닌 "나"로 불러 주었다. 이게… 외롭지 않다는 감정인가.'],
      ['', null, '그때, 하늘에서 분홍빛 작은 그림자가 장난스레 내려와 뮤츠의 주위를 빙글빙글 돌기 시작했다.'],
      ['뮤', 'mew', '(뮤우~!)'],
      ['뮤츠', 'mewtwo', '…네가 이 신호를 듣고 있었구나. 그래. 이제 함께 가자. 더는 아무도 부르지 않아도 되겠어.'],
      ['', null, '보랏빛 신호가 가라앉고, 관동의 하늘이 오랜만에 맑게 개었다.']
    ],

    epilogue: [
      ['', null, '며칠 뒤. 태초의 연구소.'],
      [DR, PR, '신호는 완전히 사라졌어. 포켓몬들도 모두 원래 있던 곳으로 돌아갔단다.'],
      [RV, HA, '…흥. 이번만 인정해 줄게. 하지만 다음엔 내가 먼저 도착할 테니까, 각오하라구!'],
      [DR, PR, '뮤츠가 남긴 마지막 말이 있단다. "고마워. 나를 불러 줘서."'],
      [DR, PR, '너 덕분에 관동은 다시 평화로워졌어. 하지만 포켓몬의 세계는 넓지. 모험은 이제 시작이란다!'],
      ['', null, '— 1부 끝, 그리고 새로운 모험으로 —']
    ]
  };

  /* ---------- 대화창 UI ---------- */
  let cur = null;
  const Story = PTD.Story = {
    has: function (key) { return !!T[key]; },
    seen: function (key) { return PTD.Game.storySeen(key); },
    /** 이미 본 적 없으면 재생하고 본 것으로 기록. 끝나면 done 호출 */
    auto: function (key, done) {
      if (!T[key] || PTD.Game.storySeen(key)) { if (done) done(); return; }
      Story.play(key, done, true);
    },
    play: function (key, done, mark) {
      const sc = T[key]; if (!sc || !sc.length) { if (done) done(); return; }
      if (cur) Story.close();
      const root = document.createElement('div'); root.className = 'story';
      root.innerHTML = '<div class="sdim"></div><div class="sstage"><canvas class="sport" width="20" height="20"></canvas></div>' +
        '<div class="sbox win"><div class="sname"></div><div class="stext"></div><div class="snext">▶</div></div>' +
        '<button class="sskip btn dim" type="button">건너뛰기 ▶▶</button>';
      document.body.appendChild(root);
      const nameEl = root.querySelector('.sname'), textEl = root.querySelector('.stext'), port = root.querySelector('.sport'), stage = root.querySelector('.sstage');
      let i = -1, timer = null, full = '', pos = 0, typing = false, closed = false;
      function finish() {
        if (closed) return; closed = true; clearInterval(timer); document.removeEventListener('keydown', onKey, true);
        if (root.parentNode) root.parentNode.removeChild(root); cur = null;
        if (mark) PTD.Game.markStory(key);
        try { if (done) done(); } catch (e) { if (g.console) console.error(e); }
      }
      function show(n) {
        i = n; if (i >= sc.length) { finish(); return; }
        const l = sc[i]; full = l[2]; pos = 0; typing = true;
        nameEl.textContent = l[0] || ''; nameEl.style.visibility = l[0] ? 'visible' : 'hidden';
        stage.style.visibility = l[1] ? 'visible' : 'hidden';
        if (l[1]) { try { PTD.Sprites.paint(port, l[1]); } catch (e) { /* 초상화 오류는 무시 */ } }
        root.classList.toggle('narr', !l[0]); textEl.textContent = ''; root.classList.remove('done');
        clearInterval(timer);
        timer = setInterval(function () {
          pos += 1; textEl.textContent = full.slice(0, pos);
          if (pos % 3 === 0 && PTD.Sound) PTD.Sound.play('tick');
          if (pos >= full.length) { typing = false; clearInterval(timer); root.classList.add('done'); }
        }, 26);
      }
      function next() {
        if (typing) { clearInterval(timer); textEl.textContent = full; typing = false; root.classList.add('done'); }
        else show(i + 1);
      }
      function onKey(e) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); next(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(); }
      }
      root.addEventListener('click', function (e) { if (e.target.closest('.sskip')) { finish(); return; } next(); });
      document.addEventListener('keydown', onKey, true);
      cur = { close: finish };
      show(0);
    },
    close: function () { if (cur) cur.close(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
