# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

티니핑 러너: 숫자 문을 골라 친구를 모으고 무지개 7계단을 오르는 3D 러닝 게임. 바닐라 JS + Three.js r128, 빌드·패키지·서버 없음. UI 문구, 주석, 문서는 한국어로 쓴다.

## 명령

실행: `index.html`을 브라우저로 연다 (`file://`도 된다).

```bash
# 문법 검사 (린트 도구는 없다)
node --check js/app.bundle.js

# 브라우저 시험 (Git Bash). PART로 하나만 고른다: menu | shop | lose | win | hard
export MSYS_NO_PATHCONV=1   # 없으면 --base 값이 C:/Program Files/Git/... 로 바뀐다
T="$(cygpath -m ~)/.claude/skills/dev-webgame-browser-test/scripts/tool.mjs"
PART=menu node "$T" run tests/play.mjs --site . --base /game-teenieping-runner/ --out test-results/menu

# 특정 나이·스테이지로 끝까지 달리기
PART=hard AGE=12 STAGE=5 node "$T" run tests/play.mjs --site . --base /game-teenieping-runner/ --out test-results/hard

# 배포된 주소 시험: --site/--base 대신 --url
PART=menu node "$T" run tests/play.mjs --url https://kim-sangbum.github.io/game-teenieping-runner/ --out test-results/live-menu
```

- `menu`는 화면 조작과 규칙 검사(승리 경로, 문 색, 스테이지 난이도, `design.md` 색 일치)이고, `shop`은 상품 수·그림·구매·저장을 확인하고, `lose`/`win`/`hard`는 실제 키 입력으로 한 판을 달린다. `PART`를 빼면 `hard`를 뺀 전부를 차례로 돌린다.
- 동시에 2개까지만 돌린다. 4개를 돌리면 게임이 느려져 `win`이 시험의 한 판 제한 시간(150초)을 넘겨 실패할 수 있다.
- 결과와 스크린샷은 `test-results/`(git 제외)에 남는다.

배포: `main`에 push하면 `.github/workflows/pages.yml`이 `index.html`, `css/`, `js/`만 GitHub Pages에 올린다.

## 코드는 `js/app.bundle.js`에서만 고친다

- `index.html`은 `js/three.min.js`와 `js/app.bundle.js`만 불러온다. 이름은 bundle이지만 생성물이 아니라 손으로 관리하는 원본이다.
- `js/main.js`, `js/database/`, `js/engine/`, `js/ui/`는 게임이 쓰지 않는 v1 모듈이다. 여기를 고쳐도 게임에 반영되지 않는다. README의 "기존 기능"과 "파일 구조"는 이 v1 기준 설명을 포함한다.
- `scratch/*.ps1`은 예전 일회성 점검 스크립트다.

## 구조

전체가 하나의 IIFE이고 클래스가 의존 순서대로 놓여 있다: `UserDatabase` → `DifficultyManager` → `SoundFx` → `ParticleSystem` → `Stickman3D`/`CrowdManager3D`/`CharacterPreview` → `Obstacles3D` → `GameEngine3D` → `UIManager` → 부트스트랩.

- **엔진과 UI는 서로 모른다.** 부트스트랩이 콜백으로 잇는다. 엔진은 `onHudUpdate`(`_emitHud`)와 `onGameEnd`로 알리고, UI는 `startGame`/`restartGame`/`nextStage`, `onPauseToggle`, `onExitGame`으로 엔진을 움직인다. 보상과 기록은 `UIManager.showResultModal`에서 한 번만 저장한다.
- **상태:** `READY` → `RUNNING` → `STAIR_PHASE` → `CINEMATIC_CHEST` → `VICTORY`, 또는 `GAME_OVER`. 일시정지는 상태가 아니라 `isPaused` 플래그다. 결과 창은 `setTimeout`이 아니라 `pendingResult`로 예약해서 일시정지와 로비 이동에 맞춰 멈추거나 취소된다.
- **한 판 초기화**는 `startLevel`에서 한다. 판마다 유지되는 값을 추가하면 여기서 초기화한다. 트랙은 `_buildTrack3D`가 매번 새로 만들고 이전 것은 `disposeTree`로 GPU 자원까지 지운다.
- **두 겹의 화면:** 3D는 Three.js, 떠오르는 글자와 파티클은 2D 캔버스 `#particle-canvas`에 그린다. 3D 위치를 2D로 옮길 때는 `_toScreenPos`를 쓴다.
- **좌우가 뒤집혀 있다.** 카메라가 +Z를 보므로 3D의 +X가 화면 왼쪽이다. `playerX`는 화면 기준(음수가 왼쪽)이라 3D 좌표와 비교할 때 `-this.playerX`를 쓴다.
- **캐릭터**는 도형과 재질을 공유한다(`CrowdManager3D`의 `kit`). 꾸미기는 `lookFromUser`를 거쳐 게임, 로비·상점 미리보기, 상점 카드 그림(`ItemThumbs`)에 똑같이 적용된다.
- **주인공은 `CrowdManager3D.pool[0]`**이다. 크기 1로 맨 앞에 서고 왕관(`setLeadCrown`)과 오라가 붙는다. 나머지는 `FRIEND_SCALE`(2/3) 크기로 뒤에 모인다.
- **상점 상품**은 `ShopCatalog`의 한 줄이고, 마지막 값 `style`이 3D 모습을 정한다. 있는 모양에 색만 바꾼 상품은 줄만 추가하면 되고, 새 모양은 `Stickman3D._addCostume`에 `shape`를 추가한다. 장식은 `_bakeCostume`이 재질별로 합치므로 움직이는 장식은 여기에 넣지 않는다. 이미 판 상품의 `id`는 저장된 프로필이 쓰므로 바꾸거나 지우지 않는다.
- **저장**은 `localStorage`의 `hyper_run_users_v1`, `hyper_run_active_user_id_v1`, `hyper_run_sound_v1`이다. 저장소가 막혀 있거나 값이 깨져도 게임이 떠야 한다.
- `window.TeeniepingRunner = { engine, userDb, DifficultyManager }`는 시험이 상태를 읽는 통로다. 이름을 바꾸면 `tests/play.mjs`도 고친다.

## 난이도 규칙 (`DifficultyManager`)

- 나이 구간은 `toddler`(7세 이하), `junior`(8~10), `middle`(11~13), `pro`(14 이상)이다.
- `generateValidatedTrackGates`는 문을 최선으로 고르면 중간에 0명이 되지 않고 7계단 정상에 닿도록 보장한다. 첫 문은 둘 다 더하기다. 문이나 계단 비용을 바꿔도 이 보장을 지켜야 한다.
- 문 색: 7세 이하는 더하기 파랑·빼기 빨강, 8세 이상은 연산과 무관한 무지개 7색 무작위. 8세 이상에서는 색이나 하트 장식이 정답 단서가 되면 안 된다 (`pickGateStyle`).
- 8세 이상은 짝수 스테이지에서 속도가 오르고, 홀수 스테이지에서 문이 1쌍 늘어 간격이 줄며, 9스테이지에서 멈춘다 (`getStageRamp`).

## 문서

- `design/plan.md`: 기획과 완료 기준. 사용자 승인 없이 고치지 않는다. 문 색과 스테이지 난이도 규칙은 여기 없고 README의 v2 절에 있다.
- `design/design.md`: 색의 기준 문서. 색을 바꾸면 코드와 함께 고친다. 적힌 색이 코드에 없으면 `PART=menu` 시험이 실패한다.
