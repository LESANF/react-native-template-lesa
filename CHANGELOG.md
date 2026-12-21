# Changelog

[Keep a Changelog](https://keepachangelog.com/ko/1.1.0/) · [Semantic Versioning](https://semver.org/lang/ko/)

버전이 두 개다. **`package.json`** 은 템플릿 자체 버전이고, **`env-candidates.ts` 의
`version.app`** 은 생성된 앱의 버전이다(받는 쪽이 관리한다).

릴리즈 절차는 [docs/config.md](docs/config.md) "릴리즈".

## [Unreleased]

## [0.0.15] — 2026-12-21

### Added

- **앱 아이콘 전환(`@bsky.app/expo-dynamic-app-icon` 2.0.0).** 후보는 `src/constants/app-icons.ts` 한 곳에서 정하고(비우면 꺼진다)
  SETTINGS 탭에서 고른다. 자리표시 아이콘 `dark` · `mono` 를 넣었다. Android 런처 필터가 `activity-alias` 로 옮겨진다 — `docs/config.md`

### Fixed

- **`<Text>` 에 색을 주면 타이포가 사라지던 문제.** 클래스 병합기가 자체 타이포 이름(`text-body`·`text-heading-*`·`text-size-*`)을
  색으로 분류해 `text-<color>` 와 만나면 하나를 버렸다 — `<Text color="muted">` 는 크기·굵기를, 기본 `<Text>` 는 `text-foreground` 를,
  `Input` 은 `text-size-md` 를 잃었다(조합 4,072개 중 483개, 0.0.1 부터). 이름을 병합기에 등록한 `tv` 를 `src/styles/tv.ts` 에 두고
  컴포넌트가 그것만 쓴다. `tailwind-variants` 직접 import 는 ESLint error 고, `tv.test.ts` 가 CSS 의 이름과 등록을 대조한다.
  **글자 크기가 바뀐다** — 색을 준 텍스트가 RN 기본 14 에서 지정한 크기(`body` 16 등)로, 입력 글자가 16 으로 돌아온다 — `docs/ui.md`
- **모든 화면의 루트를 `InsetView` 로.** 탭·스택 예제 화면이 safe area 를 처리하지 않아 내용이 상태바에 겹쳤다.
  탭 안은 `edges={['top', 'left', 'right']}`, 루트 스택은 네 변, `ButtonDock` 화면은 하단을 dock 에 맡긴다.
  화면 여백은 `InsetView` 안쪽 뷰에 준다(인라인 inset 이 같은 변의 `p-4` 를 덮는다) — `docs/ui.md`

### Changed

- **시스템 바를 `expo-status-bar` + `expo-navigation-bar` 로.** `react-native-edge-to-edge` 가 폐기됐다(RN 0.86+ 가 edge-to-edge 를
  내장, Expo 가 `edgeToEdgeEnabled=true` 와 `Theme.EdgeToEdge` 를 prebuild 에서 쓴다). `ScreenSystemBars` 의 props(`style`·`hidden`)는
  그대로고 Android 내비게이션 바도 같은 `style` 을 따른다. 플러그인 옵션 `enforceNavigationBarContrast: false` 는
  `expo-navigation-bar` 의 `enforceContrast: false` 로, `expo.doctor` 의 Directory 예외는 지웠다
- **SDK 58.1.4(`expo install --fix`).** expo 58.0.23 → 58.1.4, react-native 0.88.1 → 0.88.2, expo-router 58.0.30 → 58.1.1,
  react-native-screens 4.30.1 → 4.31.0, react-native-worklets 0.13.0 → 0.13.3, expo-web-browser 58.0.7 → 58.1.0,
  expo-dev-client 58.0.18 → 58.0.23 외 11개(expo-\*·@expo/metro-runtime·jest-expo). Metro 가 0.88.2 로 올라갔지만 Expo 기본 설정이
  패키지 해석 변경을 opt-out 해 `metro.config.js` 는 그대로다. SDK 59 는 2026-12-21 기준 베타라 올리지 않았다
- **서드파티 minor/patch.** RNFB 27.1.0 → 27.2.0, uniwind 1.13.0 → 1.14.1, zustand 5.0.16 → 5.1.0,
  @tanstack/react-query 5.104.5 → 5.108.9, axios 1.20.0 → 1.22.0, react-native-notify-kit 10.9.1 → 10.11.0,
  react-native-permissions 5.6.3 → 5.7.1, tailwindcss 4.3.3 → 4.3.5, prettier 3.9.10 → 3.10.3 외 9개
- **hot-updater 1.1.8 → 1.2.9.** CLI · SDK · provider 패키지를 같이 올린다. **서버는 DB 마이그레이션과 재배포를 연달아 한다** —
  `hot-updater init` 으로 만든 배포는 `npx hot-updater init --provider <provider> --from-env-file .env.hotupdater` 를 다시 돌리고,
  자체 서버는 배포할 때 `npx hot-updater db migrate <서버 엔트리>` 를 돌린다. 없어진 명령: `keys generate` · `doctor --fix` ·
  `build:*` / `run:*`. raw Insights 보존 기본값이 90일 → 30일로 줄었다(1.2.8). `hot-updater.config.ts` 는 그대로다
- **i18next 26 → 27 · react-i18next 17 → 18.** `fallbackLng` 와 `keySeparator: false` 를 이미 명시하고 있어 코드 변경이 없다
- **tailwind-variants 3 → 4.** 병합 테이블을 내장해 `tailwind-merge` 를 의존성에서 뺐다. 템플릿의 변형 조합 4,072개에서 v3 와 클래스 출력이 같다
- 올리지 않은 것 — `eslint` 10(`eslint-config-expo@58` 이 끌고 오는 `eslint-plugin-import`·`eslint-plugin-react` 의 peer 가 9 까지) ·
  `typescript` 7(Expo 가 `~6.0.3` 고정) · `@bacons/apple-targets` 5.0.0(0.0.14 와 같은 이유)

### Removed

- **임시 RN Maven 미러(0.0.14)** — `repo.reactnative.dev` 프록시가 복구돼(2026-11-11 측정 3.2–3.8 MB/s, 0.0.14 때 100–200 KB/s)
  `prebuild` 스크립트의 `ENTERPRISE_REPOSITORY`, `plugins/with-rn-maven-mirror.ts`, `with-plugin.ts` 의 한 줄, README 상단 경고를 지웠다

### Docs

- **`pnpm doctor` → `pnpm run doctor`.** `pnpm doctor` 는 pnpm 내장 진단 명령이라 expo-doctor 가 돌지 않는다(pnpm 12.29 에서 확인). CI 는 처음부터
  `pnpm run doctor` 였다 — README·AGENTS·`docs/config.md` 표기만 고쳤다

## [0.0.14] — 2026-11-09

### Added

- **`.github/workflows/expo-doctor.yml`** — KR/JP 앱의 expo-doctor 워크플로 이식. 의존성·`app.config.ts` 가 바뀌는 PR 에서 prebuild 뒤 `expo-doctor` 를 돌리고 결과를 PR 댓글로 남긴다(`.github/scripts/expo-doctor.sh`)
- **`ci.yml` 에 `pnpm run doctor`** — 모든 PR 에서 돈다. 코드가 그대로여도 SDK 패치가 나오면 실패해 밀린 `expo install --fix` 를 잡는다

### Changed

- **SDK 58 패치 업데이트(`expo install --fix`).** expo 58.0.19 → 58.0.23, react-native 0.88.0 → 0.88.1,
  expo-router 58.0.26 → 58.0.30, safe-area-context 5.10.1 → 5.11.1, screens 4.30.0 → 4.30.1 외 11개(expo-\*·@expo/metro-runtime·jest-expo)
- hot-updater 1.1.3 → 1.1.8 — 1.1.6 이 `useFrameworks: 'dynamic'`(이 템플릿의 설정)에서 iOS 링크를 고쳤다.
  `@bacons/apple-targets` 는 4.0.6 에 둔다 — KR 참조 앱이 `^4.0.6` 이고, 5.0.0 은 SDK 55 의 `@expo/prebuild-config` 를
  런타임 의존성으로 끌고 와 SDK 58 것과 두 벌이 된다(푸시 off 라 검증 불가)

- **임시 — RN prebuilt 산출물을 Google Maven 미러에서 받는다.** `repo.reactnative.dev` 프록시가 100–200 KB/s 로
  기다 멈춰 첫 `pod install`·Gradle 동기화가 끝나지 않아, `prebuild` 스크립트에 `ENTERPRISE_REPOSITORY` 를
  고정했다. iOS 는 RN 의 cocoapods 스크립트가 그 env 를 읽고, Android 는 새 `plugins/with-rn-maven-mirror.ts` 가
  같은 env 로 `com.facebook.(react|hermes).*` 한정 저장소를 `android/build.gradle` 맨 앞에 넣는다. 같은
  파일·`.sha1` 을 ~3 MB/s 로 받는다. 프록시가 복구되면 지운다. 자세한 건 README 상단 경고와 `docs/config.md`

### Removed

- **`patches/` 전부** — `react-native`(인스펙터 Touchables 리마운트) · `expo-dev-menu`(Dev Menu 아이콘 모양) ·
  `@bacons/apple-targets`(`--no-clean` prebuild 크래시). 패치는 정확한 버전에 묶여 `expo install --fix` 를 막는다.
  템플릿은 최신 안정 SDK 를 따라가고 땜질하지 않는다. 앞의 둘은 dev 전용이고 RN 수정은 0.89 에 들어 있다.
  apple-targets 는 `--no-clean` 만 피하면 된다(기본 prebuild 는 재생성)

## [0.0.13] — 2026-10-27

### Changed

- **Expo SDK 57 → 58.** RN 0.86.3 → 0.88.0, React 19.2.3 → 19.3.0, expo-router 58, gesture-handler 2.32 → 3.3,
  reanimated 4.7, worklets 0.13, safe-area-context 5.10(iPhone Duo 좌우 inset), screens 4.30. `expo-doctor` 20/20
  (edge-to-edge 의 Directory "unmaintained" 경고는 `expo.doctor` 예외로 둠), `expo install --check` 통과.
  `expo.install.exclude` 의 `jest`·`@types/jest` 는 SDK 58 이 jest 30 을 받으므로 제거. `expo-constants` 는
  expo-router 의 required peer 라 직접 의존성으로 유지한다(빼면 doctor 의 peer 검사가 실패). 올리는 절차는 `MIGRATION.md`
- **푸시 — RNFB 26.3.3 → 27.1.0.** SDK 58 의 scene 기반 AppDelegate 에 `FirebaseApp.configure()` 를 넣는
  플러그인이 27 부터다(26 은 조용히 건너뛴다). Firebase 13 이 SPM 전용이라 `useFrameworks` 를 `static` → `dynamic`
  으로, RNFB 플러그인의 `disableSPM` 과 `$RNFirebaseDisableSPM` 주입(`plugins/with-ios-plugin.ts`)을 지웠다
- **OTA — hot-updater 0.36 → 1.1.3(v1).** v0 Android 가 RN 0.88(Kotlin 2.2)에서 컴파일되지 않는다. v1 은
  인스턴스 API(`src/lib/ota.ts` 의 `HotUpdater.init` 1회) · 플러그인 `@hot-updater/expo` · 자체 fingerprint
  스킴(`@expo/fingerprint` devDep 제거). **v0 서버와 호환되지 않는다** — 별도 엔드포인트와 새 네이티브 빌드
- SDK 58 breaking 대응: `Stack initialRouteName` prop 제거(`unstable_settings.anchor` 만), `InteractionManager`
  → `requestIdleCallback`, `expo-router/native-tabs` 경로, RN strict 타입(`ViewInstance`·`TextInputInstance`),
  `expo-build-properties` `enableSceneSupport` 삭제 · `enableMinifyInReleaseBuilds`, `expo-localization` 플러그인
- 탭바가 `insets.left/right` 를 먹는다 — iPhone Duo 펼침·가로. 탭 안 화면 규칙은 `edges={['top', 'left', 'right']}`
- 패치 재타깃: `react-native@0.88.0`(PR #58705 는 0.88.0 에도 미포함) · `expo-dev-menu@58.0.11`. 둘 다 그대로 적용

### Added

- **`patches/expo-dev-menu@58.0.11.patch`** — Dev Menu 헤더의 앱 아이콘이 홈 화면과 같은 모양으로 나온다.
  iOS 는 과한 cornerRadius(16/38pt) 가 배지 가장자리를 잘랐고, Android 는 adaptive 레이어를 마스크·크롭
  없이 겹쳐 배지 위치가 어긋났다(dev 전용). 이력·조건은 `patches/README.md`

## [0.0.12] — 2026-09-28

### Added

- **`patches/react-native@0.86.3.patch`** — Element Inspector 의 Touchables 토글이 앱을 리마운트해
  내비게이션·상태가 날아가던 것을 없앤다(dev 전용). 업스트림 PR facebook/react-native#58705 와 같은 코드,
  0.88+ 로 올릴 때 제거. 이력·조건은 `patches/README.md`

### Changed

- Expo SDK 57 패치 버전을 `expo-doctor` 기대치로 올렸다 — `expo`, `expo-router`, `expo-constants`,
  `expo-build-properties`, `@expo/metro-runtime`. 21/21 통과

## [0.0.11] — 2026-09-22

### Fixed

- **`semantic.css` 에 `@variant light` 블록을 되살렸다.** 0.0.10 은 light 값을 `@theme static` 에만 두어
  Uniwind 가 부팅 때 `Theme light is missing variable --color-…` 를 냈다. 의미 토큰은 등록·light·dark
  세 블록에 같이 넣는다 — `use-colors.test` 가 셋의 집합이 같은지 본다

## [0.0.10] — 2026-09-22

### Added

- `UnderlineText`·`StrikethroughText` — 선을 뷰로 그린다. `textDecorationLine` 은 두께·색·위치를 못 잡는다
- `useDismissKeyboardOnBackground`(루트 레이아웃에서 호출) — iOS 가 백그라운드 전환 때 포커스를 남겨 복귀
  후 키보드가 안 뜨는 문제. `useDebouncedValue`
- `components/icons/icon.tsx` — 모든 아이콘의 바탕. `onPress` 를 주면 `Pressable` 로 감싼다(`hitSlop` 16).
  탭 아이콘이 이 위로 옮겨 갔다
- `lib/dayjs`(로케일을 `DEFAULT_LANGUAGE` 로 한 번 건다) · `utils/format`(로케일 중립 표기만) · `dayjs` 의존성
- `constants/motion` — 시간·곡선·스프링 공통 상수
- ESLint: 상위 폴더 상대경로(`../`) import 를 warn 으로 막고 `@/` alias 로 통일
- `docs/ui.md` "UI 원칙" — Figma 인스턴스 분포 검증, 높이는 감싸는 뷰가, 구조 우선, 행간 안전값

### Changed

- **`Input` 구조** — 높이·테두리·배경이 입력에서 감싸는 뷰로 옮겨 갔다(`className` 대상이 바뀐다).
  입력은 `text-size-md` 만, 행간 없음. `hint`·`left`·`right` 추가, `editable` 대신 `disabled`. 모양은 그대로
- **`Button` 동작** — `textClassName`, 라벨 한 줄, `ghost`·`link` 는 로딩 중 라벨 유지, 로띠 점 색을
  variant 별 토큰으로. `size` 와 모양은 그대로

- **색 토큰을 원시색 층으로 분리** — `colors.css` 는 `@theme static` 원시색만, `semantic.css` 가 의미 토큰을
  등록하고 light 값을 주며 dark 는 값만 바꾼다. 새 앱은 원시색만 바꾼다. 탭 라벨 색이
  `--color-tab-active`·`--color-tab-inactive` 토큰이 됐다(값은 그대로)
- **JS 색은 `useColors()`** (`lib/theme/use-colors.ts`) — 토큰 전부를 구독 하나로 읽고 테마를 따라간다.
  `constants/tab-bar.ts` 는 지웠다. ESLint 가 `src` 의 hex 리터럴, `use-colors.ts` 밖의 `useCSSVariable`,
  `getCSSVariable` 을 error 로 막는다(docs/colors-in-js.md)

## [0.0.9] — 2026-09-17

### Added

- **iOS NSE(리치 푸시 이미지)** — `targets/notification-service/` (KR verbatim) 와
  `@bacons/apple-targets@4.0.6`. 푸시가 켜진 상태에서 폴더가 있으면 `app.config.ts` 가 플러그인을
  넣는다. 안 쓰면 폴더를 지운다. 번들은 `<bundleId>.ImageNotification`, 실기는 그 프로비저닝
  프로필이 따로 필요하다(docs/push.md "iOS NSE")
- **`patches/@bacons__apple-targets@4.0.6.patch`** — 타깃이 이미 있는 prebuild(`--no-clean`) 에서
  `buildConfigurationList` 를 지우는 루프가 자기 프로퍼티를 `undefined` 로 만들어 죽는 버그.
  업스트림 #201·#206 이 리뷰 없이 열려 있고 5.0.0 도 같다. 지우는 조건은 `patches/README.md`
- `.gitignore` 에 `targets/**/generated.entitlements` — prebuild 산출물
- `patches/README.md` 에 날짜별 패치 이력 표 — 넣은 것과 뺀 것 모두

### Changed

- **pnpm 은 하한만 둔다.** `packageManager: pnpm@11.10.0` 정확 핀을 빼고 `engines.pnpm: ">=12"`
  (`node: ">=22"`)로. corepack 심이 핀 버전으로 내려가서 전역 12 를 깔아도 프로젝트 안에서는
  11 이 돌았다. `only-allow pnpm` 은 그대로. CI 의 `pnpm/action-setup` 은 `version: 12`

### Removed

- `docs/handoff.md` — SDK 55·pnpm 10 시절의 AI 인수인계. 경로는 자리표시였고 D1~D19 는 `push.md` 에
  있어 살릴 것이 없었다
- `docs/template-completion.md` 는 남기되 **생성 프로젝트에 복사하지 않는다**(CLI `REPO_ONLY`).
  템플릿 레포의 진행 기록이라 받는 쪽엔 소음이었다
- `eslint.config.test.ts` 를 걷어냈다. 경로 기반 규칙을 검사하려고 `src/` 에 임시 파일을
  만들었는데, `src/app/` 아래에 파일이 생겼다 지워지면서 expo-router 가 라우트를 재생성하고
  Metro 가 리로드했다 — 에디터가 테스트를 자동 실행하면 끝없이 반복된다(실개발에서 보고).
  eslint 를 프로세스로 띄우는 테스트라 템플릿이 들고 있을 값이 아니다. 경계 규칙은 `lint`
  가 매번 돌리므로 위반은 그때 잡힌다

## [0.0.8] — 2026-09-16

### Added

- `pnpm release:check` — 템플릿 태그 · CLI `TEMPLATE_REF` · CLI 태그 · npm 네 군데가
  어긋났는지 본다. 하나만 빠지면 `npx create-lesa-app` 이 **옛 템플릿을 조용히 준다** —
  에러도 경고도 없다. 실제로 0.0.1~0.0.7 릴리즈에서 매번 하나씩 빠졌다.
  어긋나면 할 일까지 출력하고 exit 1 한다. npm 은 레지스트리를 직접 조회한다
  (`npm view` 는 캐시 때문에 방금 올린 것을 놓친다)

## [0.0.7] — 2026-09-16

### Fixed

- **푸시를 켜면 prebuild 가 실패했다.** `expo-build-properties@57.0.19` 의
  `enableSceneSupport` 가 `AppDelegate` 를 고치는 다른 플러그인과 충돌한다 — 푸시가 켜지면
  RNFB 가 `FirebaseApp.configure()` 를 넣으므로 이 템플릿이 정확히 그 경우다. 57.0.20 으로
  올려 해소했다([#50210](https://github.com/expo/expo/issues/50210)).
  푸시 ON 상태로 prebuild → `xcodebuild` 까지 확인했다(error 0, Firebase pods 컴파일)

## [0.0.6] — 2026-09-16

### Fixed

- `app.config.ts` 의 lint 위반 2건. `process.env[key]` 동적 접근(Metro 가 인라인 못 한다)과
  `require('node:fs')`. 값을 인자로 받게 바꾸고 일반 import 로 되돌렸다 — `@types/node` 는
  이미 참조돼 있다

### Changed

- iOS 27 UIScene 을 **공식 스위치로 교체**했다 — `expo-build-properties` 의
  `ios.enableSceneSupport: true`. 자체 플러그인(`plugins/with-ios-scene.ts`)과
  `expo@57.0.22` 패치를 지웠다. Expo 가 SDK 57 에 **opt-in** 으로 낸 것이다
  ([#50191](https://github.com/expo/expo/pull/50191) 런타임 ·
  [#50205](https://github.com/expo/expo/pull/50205) 스위치) — SDK 중간에 기본값을 바꾸면
  기존 앱의 AppDelegate 가 깨지기 때문이다. 하루 만에 upstream 이 따라왔다
- `expo` 57.0.22 → 57.0.23, `expo-build-properties` 57.0.17 → 57.0.19

## [0.0.5] — 2026-09-15

### Fixed

- `adaptive-icon.png` 을 아이콘 파이프라인의 **여백 있는 foreground 산출물**로 교체했다.
  풀블리드를 1024 로 줄여 넣었더니 Android 런처 마스크(108dp 중 가운데 72dp)에 가장자리가
  잘렸다. `icon.png` 은 풀블리드가 맞고 그대로다(파이프라인 산출물과 바이트 동일 확인)

## [0.0.4] — 2026-09-15

### Fixed

- **iOS 27 SDK 에서 앱이 실행되지 않았다.** Apple 이 UIScene 생명주기를 필수로 만들었고,
  SDK 57 템플릿은 `AppDelegate` 가 window 를 만들어서 **빌드는 되고 실행에서 죽었다**
  (`UIScene life cycle is required for apps built with this SDK`). `patches/expo@57.0.22.patch`
  가 런타임 클래스 3개를, `plugins/with-ios-scene.ts` 가 Info.plist scene manifest ·
  AppDelegate 수정 · `SceneDelegate` 선언을 맡는다. 출처는 upstream
  [expo/expo#50026](https://github.com/expo/expo/pull/50026)(SDK 57 타깃, 미머지) 원본 파일
  그대로다. 제거 조건은 `patches/README.md`
- 앱 아이콘 배지가 어긋나 있었다. `app-icon-badge` 오버레이가 1024×1024 고정인데 아이콘이
  1254px 이라 배너가 폭의 81.7% 만 덮고 하단이 아니라 y 67~82% 에 앉아 아이콘 본체를
  가렸다. `icon.png`·`adaptive-icon.png` 를 1024×1024 로 맞췄다

## [0.0.3] — 2026-09-15

### Docs

- 검증 기준을 명시했다 — **npm 최신이 아니라 Expo 다.** `pnpm doctor` + `expo install --check`
  가 통과하면 맞는 상태다. RN·React 는 `bundledNativeModules.json` 이 정하므로 npm 에 더
  높은 버전이 있어도 올리지 않는다(SDK 57 = RN 0.86.3). `AGENTS.md` ④ · `docs/config.md`
- Xcode 27 을 기록했다. Apple 이 `Simulator.app` 을 `DeviceHub.app` 으로 대체했고
  `@expo/cli` 에 fallback 이 들어가 있다(expo/expo#46757) — 템플릿이 할 일은 없다.
  `xcrun simctl` 은 그대로 동작하므로 딥링크·푸시 검증 명령은 유효하다
- `template-completion.md` 의 "커밋 전" 헤더 2개와, 뒤집힌 테스트 결정을 실제 상태로 맞췄다

### Fixed

- **크래시 리포터가 부팅을 죽일 수 있었다.** 앱이 넣은 `onStageError`·`onProgress` 가
  throw 하면 `runPreloader` 가 reject 돼 splash 가 끝나지 않고 앱이 아예 뜨지 않았다.
  이 콜백들은 이미 뭔가 잘못됐을 때 불린다 — 이제 격리하고, 실패는 콜백보다 먼저
  기록한다(콜백이 throw 하면 기록까지 사라졌다)

- 딥링크 파라미터가 인코딩된 경우 라우팅이 어긋났다. 파서가 세그먼트를 나눠 디코딩한 뒤
  **다시 이어서 재분할**하는 바람에 인코딩된 슬래시(`menu-4/a%2Fb`)가 세그먼트 개수를
  바꿨고, expo 경로에는 디코딩된 값이 재인코딩 없이 들어갔다(`/(tabs)/menu-4/a b`).
  이제 세그먼트 배열이 원본이고 경로에 넣을 때 다시 인코딩한다 — 공백·슬래시·한글 id

### Added

- 자리표시 로그인 화면(`app/auth/login.tsx`). auth 게이트가 `AUTH_LOGIN_PATH` 로 push
  하는데 **그 라우트가 템플릿에 없어서**, 게이트를 켠 딥링크가 `+not-found` 로 떨어지고
  보류 의도는 이미 저장된 뒤라 빠져나갈 길이 없었다. 앱은 화면 내용만 교체하면 되고
  계약은 하나다 — 성공하면 `signIn(tokens)`. 개발용 로그인 버튼은 `__DEV__` 안에 있다

- 푸시 payload → url 추출 테스트 8개. 계약 키가 어긋나면 알림이 조용히 아무 일도 안 한다

- 프리로더 테스트 19개 — 부팅 오케스트레이션 7, 강제 업데이트 12. 버전 비교가 틀리면
  전 사용자가 스토어로 막히거나 아무도 막히지 않는다

- 딥링크 parser 테스트 9개 — 인코딩된 세그먼트가 라우트 모양을 바꾸지 않는지

- **providers 역류 error 가 `features/` 에서 발동하지 않았다.** flat config 는 같은 rule
  키를 쓰는 블록 중 마지막 것만 적용하는데, cross-feature 블록이 같은
  `no-restricted-imports` 를 다시 써서 providers 규칙을 통째로 덮었다 — 그 규칙이 가장
  중요한 곳이 features 다. error(providers)는 `import/no-restricted-paths`,
  warn(나머지)은 `no-restricted-imports` 로 키를 갈라 고정했다. 실제로 eslint 를 돌리는
  회귀 테스트 5개 추가(수정 전 코드에서 3개 실패하는 것을 확인)
- providers 끼리 절대경로로 조립하는 것도 error 로 잡았다 — provider 합성은 정상이다

- Android release 서명 주입이 앵커를 못 찾으면 **throw 한다.** 그냥 두면 두 가지로
  조용히 망가졌다 — signingConfigs 주입만 실패하면 Gradle 이 없는
  `signingConfigs.release` 를 찾고, buildTypes 치환만 실패하면 **debug 키로 서명된
  릴리즈가 그대로 나간다.** `signingConfigs` 와 `buildTypes` 사이에 주석 한 줄만 끼어도
  앵커가 깨지는 것을 실측했다. 테스트 7개 추가
- reanimated 목에 템플릿이 실제로 쓰는 `FadeIn`·`FadeOut`·`runOnJS`·`useDerivedValue`·
  `useAnimatedReaction` 이 빠져 있었다 — 화면 테스트를 쓰는 순간 undefined 로 터진다

### Added

- 테스트 — `env.ts` 환경 접기 · 딥링크 디스패처 큐·중복 제거 · eslint 경계 규칙 ·
  Android 서명 주입 · 프리로더. **네이티브 모듈 목 없이 도는 것만** 둔다

### Fixed

## [0.0.2] — 2026-09-14

### Added

- MIT 라이선스. public 레포인데 라이선스가 없어서 아무 권리도 주지 못하고 있었다
- README 를 공개 — 그동안 본문이 HTML 주석 안에 있었다. 영어를 기본으로 두고 한국어는
  `README.ko.md` 에 둔다(`docs/` 는 한국어 유지). `npx create-lesa-app` 으로 시작하도록
  다시 썼고, "주입 = 활성화" 표를 넣었다
- 릴리즈·다운로드·스타·라이선스 배지

### Changed

- **jest 에서 네이티브 모듈 목을 걷어냈다.** MMKV·RNFB·notifee·reanimated 를 목으로
  세우면 목을 실제 API 와 맞추는 일이 본업이 된다 — 이름 하나 어긋나면(v4 는 `delete` 가
  아니라 `remove`) 아무 소리도 안 난다. 템플릿 테스트는 목 없이 도는 순수 로직만 다루고,
  화면·스토어 테스트는 필요한 앱이 자기 방식대로 세운다. `jest-setup.ts` 삭제

- SDK 57 패치를 최신에 맞췄다 — expo 57.0.21 → 57.0.22 외 15개. **네이티브에 영향이
  있으므로 재빌드가 필요하다**
- `expo.install.exclude` 에 `jest`·`@types/jest` 를 넣었다. Expo 는 jest 29 를 기대하지만
  이 템플릿은 30 을 쓴다 — `expo install --fix` 가 매번 되돌리려 드는 것을 막는다

- 브랜치 모델을 정했다 — `feature/xxx` → 버전 브랜치(`0.0.2`) → `master`.
  master 로 머지되는 것이 실 배포이고 태그는 그 뒤에 master 에서 단다. 머지는 항상
  merge commit(squash 는 커밋 단위 이력과 `Co-Authored-By` 트레일러를 뭉갠다).
  `AGENTS.md` ④ 와 `docs/config.md` "릴리즈"
- 커밋 메시지를 영어로 쓴다(공개 레포)

### Fixed

- `docs/config.md` 의 버전 표가 `minor 0.2.0` / `patch 0.1.1` 로 남아 있었다 —
  0.0.1 재시작 때 놓쳤다
- `docs/template-completion.md` 의 "커밋 전" 표기가 전부 거짓이었다(마지막 감사 07-28).
  전부 커밋돼 `v0.0.1` 로 나갔다 — 릴리즈 상태 절을 추가하고 `[~]` 를 "커밋됨, 기기에서
  미검증" 으로 재정의했다
- README 구조 절이 실제 트리와 달랐다 — `constants` `hooks` `types` `utils` 누락,
  존재하지 않는 `lib/ota` 표기

## [0.0.1] — 2026-09-11

첫 공개 릴리즈. **PoC** 다 — `0.0.x` 는 API·구조 안정성을 약속하지 않고 GitHub 에서
pre-release 로 표시한다. `1.0.0` 은 실제 앱 하나를 이 템플릿으로 끝까지 만든 뒤에 단다.

### Added

**부팅 파이프라인** — splash 뒤 프리로더(강제 업데이트 · OTA · 권한 슬롯) + 프리페치.
참조 앱의 `lib/preloader` verbatim 이식(대조 검증: `boot.md`).

**딥링크** — 파서 · 매처 · 큐 · 게이트 인프라 · 안전 탈출 계보(참조 앱). 어트리뷰션 SDK 는
`lib/deep-link/attribution.ts` 하나로 붙이고 뗀다.

**푸시** — FCM(RNFB 26.3.3) + notify-kit. 백그라운드/종료는 OS 가 표시하고 탭은 RNFB 로
오는 참조 앱 정책. 포그라운드 표시는 `SHOW_FOREGROUND_NOTIFICATION` 스위치.
활성화는 `firebase/` 파일 존재로 갈린다.

**OTA** — hot-updater(자체 서버). `Env.urls.ota` 가 비면 비활성.

**전역 오버레이** — `popup.confirm()` Promise 표면 · dev 네트워크 로거 FAB.

**툴링** — pnpm hoisted 링커 · prettier · 표시명 분리(`displayName`) · EAS 는 파일 존재로
갈리는 opt-in · 테스트 인프라(jest-expo + RNTL, 테스트 파일은 없음). SDK 57 패치 정렬(expo 57.0.21 · expo-router 57.0.20 ·
expo-build-properties 57.0.17 · expo-glass-effect 57.0.2).

**생성 CLI** — 형제 레포 `../create-lesa-app`. 질문 3개(앱 이름 → 필요 시 slug → Apple
Team ID)로 `env-candidates.ts` 를 치환하고 216파일을 초기 커밋한다. 복사 대상은 템플릿의
`git ls-files` — 산출물·로컬 상태를 정의상 제외한다. 계약은 `docs/cli.md` 단일 출처.

### Fixed

- `ios:release` 가 `--configuration release`(소문자)라 release 빌드에 dev 번들이 들어갔다.
  `runIosAsync.js` 가 `=== 'Release'` 정확 비교를 한다.
- `prebuild` 의 `rm -rf ios android` 접두 → `EXPO_NO_GIT_STATUS=1`. `-p` 와 함께 쓰면
  다른 플랫폼이 지워지고 재생성되지 않았다.
- 루트 `unstable_settings.anchor` 복원 — 없으면 expo-router 가 자식 정렬·딥링크 랭킹에서
  splash 가 첫 화면임을 모른다.
- 딥링크 in-flight 중복 창 · `makeKey` 키 충돌 · `external-web` 쿼리 인코딩 · 탭 이름 무검증.
- 푸시 토큰 동기화에 참조 앱의 in-flight 단일화와 fetch 후 auth 재확인 이식.
- 하이픈이 든 slug 이 잘못된 Android package 를 만들었다(`com.my-app.…`). `android.package`
  는 하이픈을 못 쓴다(SDK 57 app config 문서) → 리버스 도메인에서만 제거한다.
- CLI 가 완료 후 종료되지 않았다 — `exit()` 미호출로 인트로 타이머와 raw mode 가 이벤트
  루프를 잡고 있었다. 긴 화면에서 인트로 애니메이션 잔해가 쌓이던 것도 함께 고쳤다.
- 줄바꿈이 섞인 붙여넣기가 입력값에 `\r` 로 들어갔다(ink 는 `input === '\r'` 일 때만
  `key.return` 을 세운다).

### Docs

섹션별 6개 문서로 재편(`AGENTS.md` 가 폴더→문서 색인). 각 문서는 파일 지도 · 확정 결정 ·
거부된 대안 · 채우는 곳 · 검증 상태 순서다.

**코드 주석을 주의사항만 남기고 걷어냈다** — 813줄(20%) → 353줄(7%). 참조 앱은 2~3%다.
규칙·근거·필드 설명은 `docs/` 로 옮겼고(옮기기 전 `grep` 으로 누락 확인), 코드에는 모르면
깨지는 것만 남긴다: `app.config` 가 import 하는 파일의 런타임 import 금지, headless 공용
모듈의 React import 금지, `try/catch` 위치, 폴더 탭의 `_layout.tsx`, splash 배경색 일치 등.
코드는 한 줄도 바뀌지 않았다.

**예시값에서 회사 앱 이름을 제거했다** — 전수조사 후 `lesa-app` 으로 통일. 비ASCII 가 논점인
`sanitizedName()` 실측표만 `레사앱`·`レサアプリ` 로 둔다(ASCII 로 바꾸면 표가 결함을 증명하지
못한다 — 정규식을 직접 돌려 결과가 같은지 확인).

---

[unreleased]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.15...HEAD
[0.0.15]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.14...v0.0.15
[0.0.14]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.13...v0.0.14
[0.0.13]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.12...v0.0.13
[0.0.12]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.11...v0.0.12
[0.0.11]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.10...v0.0.11
[0.0.10]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.9...v0.0.10
[0.0.9]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.8...v0.0.9
[0.0.8]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.7...v0.0.8
[0.0.7]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.6...v0.0.7
[0.0.6]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.5...v0.0.6
[0.0.5]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/LESANF/react-native-template-lesa/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/LESANF/react-native-template-lesa/releases/tag/v0.0.1
