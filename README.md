# 포켓몬 타워 디펜스 (비공식 팬 게임)

HTML + CSS + JavaScript(Canvas)로 만든 2D 도트 타워 디펜스입니다. 빌드 과정 없이 정적 파일만으로 동작합니다.

## GitHub Pages로 배포하기
1. 새 저장소를 만들고 이 폴더의 파일을 **그대로**(index.html, css/, js/) 올립니다.
2. 저장소 **Settings → Pages → Build and deployment**에서 Source를 `Deploy from a branch`, Branch를 `main` / `(root)`로 저장합니다.
3. 1~2분 뒤 `https://계정명.github.io/저장소명/` 에서 플레이할 수 있습니다.

로컬에서는 `index.html`을 더블클릭해도 실행됩니다.

## 폴더 구조
```
index.html
css/style.css
js/data.js        포켓몬·적·스테이지·확률 등 데이터
js/save.js        LocalStorage 저장/검증
js/game.js        뽑기·강화·진화·상점·보상 로직 (DOM 없음)
js/battle.js      전투 로직 (경로·웨이브·타워·투사체·상태이상, DOM 없음)
js/sprites.js     코드로 그리는 도트 스프라이트/아이콘
js/render.js      Canvas 렌더링
js/sound.js       WebAudio 효과음/BGM
js/ui.js          메뉴 화면 UI
js/battle-ui.js   전투 HUD/입력
js/main.js        시작점
```

## 밸런스/내용 수정 팁
- 포켓몬 능력치·비용: `js/data.js`의 `add({...})`
- 스테이지(=체육관): `PTD.STAGES` — `leader`(관장), `ace`/`boss`(에이스=최종 보스), `badge`(클리어 배지), `hpScale`, `coins`, `lives`
- 새 지역을 추가하려면 `PTD.STAGES`에 `region`이 다른 체육관을 이어 붙이면 됩니다.
- 배지는 `Save.data.badges`에 저장되며(스테이지 id → true), 진화 재료로 쓰는 로직은 아직 연결하지 않았습니다.
- 뽑기 확률: `PTD.RARITY[].rate`, 천장: `PTD.CFG.GACHA_PITY`
- 스프라이트를 PNG로 바꾸고 싶으면 `PTD.Sprites.get(id)`가 20x20 캔버스를 반환하도록만 유지하면 됩니다.

팬이 만든 비영리 개인 프로젝트이며 포켓몬 및 관련 상표는 각 권리자에게 있습니다.


## 업데이트: 관동 151종 · 스토리 · 배지 이벤트

- **뽑기**: 관동 포켓몬 151종 전부가 뽑기에 나옵니다 (일반 49 / 희귀 27 / 슈퍼 희귀 70 / 전설 5). 진화형도 직접 뽑을 수 있고, 같은 포켓몬은 중복 조각이 됩니다.
- **진화**: 이브이처럼 갈래가 있는 포켓몬은 선택해서 진화합니다. 이미 가진 포켓몬으로 진화하면 합체되어 조각이 됩니다.
- **스토리**: `js/story.js` 에 오리지널 스토리(프롤로그 → 체육관 8곳 → 리그 → 에필로그)가 있습니다. 대사는 `PTD.STORY` 배열만 고치면 됩니다.
- **배지**: 진화 재료가 아니라 **수집 이벤트**(2/4/6/8개 보상)와 **포켓몬 리그 해금**(8개 필요)에 쓰입니다.
- **스프라이트**: 직접 그린 도트가 없는 포켓몬은 `js/sprite-gen.js` 가 체형·색으로 자동 생성합니다. 나중에 `PTD.Sprites` 의 `D[id]` 를 채우면 그 그림이 우선합니다.
- **밸런스 수정**: 151종의 능력치는 `js/kanto.js` 의 `FORMS` / `ROLE` 숫자만 고치면 전체에 반영됩니다.
