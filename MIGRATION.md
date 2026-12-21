# 이미 만든 프로젝트를 올리는 방법

`create-lesa-app` 은 **한 번 쓰는 스캐폴드**다. 템플릿을 릴리즈해도 이미 만든 프로젝트는
따라오지 않는다 — 의존성이 아니기 때문이다. 그래서 만든 시점에 따라 손으로 옮겨야 한다.

만든 템플릿 버전은 프로젝트 루트에서 확인한다. CLA 는 초기 커밋을 남기므로 그 시점의
`package.json` 이 아니라 **`CHANGELOG.md` 의 맨 위 버전**을 본다(생성 시 지워지므로,
없으면 아래 표의 특징으로 판별한다).

| 무엇이 있나                                                                      | 그 버전                           |
| -------------------------------------------------------------------------------- | --------------------------------- |
| `expo` 가 `~58.1` 이다                                                           | v0.0.15                           |
| `expo` 가 `~58.0` 이고 `patches/` 가 없다                                        | v0.0.14                           |
| `expo` 가 `~58` 이고 `patches/react-native@0.88.0.patch` 가 있다                 | v0.0.13                           |
| `patches/react-native@0.86.3.patch` 가 있다                                      | v0.0.12                           |
| `semantic.css` 에 `@variant light` 가 있고 `src/lib/theme/use-colors.ts` 가 있다 | v0.0.11                           |
| `src/lib/theme/use-colors.ts` 가 있고 `semantic.css` 에 `@variant light` 가 없다 | v0.0.10 (부팅 에러 — 바로 올린다) |
| `targets/notification-service/` 가 있고 `package.json` 에 `engines.pnpm`         | v0.0.9                            |
| `enableSceneSupport` 와 `expo-build-properties` `~57.0.20`, `targets/` 없음      | v0.0.7 · v0.0.8                   |
| `patches/expo@57.0.22.patch` 와 `plugins/with-ios-scene.ts`                      | v0.0.4 · v0.0.5                   |
| `app.config.ts` 에 `enableSceneSupport`, `expo-build-properties` 가 `~57.0.19`   | v0.0.6                            |
| 위 둘 다 없고 `expo` 가 `~57.0.22`                                               | v0.0.3 이하                       |

---

## v0.0.14 에서 올리기 — SDK 58.1 · 타이포 병합 · 시스템 바 (Unreleased)

```bash
# 1. SDK 58.1 — latest 가 59 로 넘어가도 58 에 머물도록 버전을 적는다
npx expo install expo@~58.1.4 && npx expo install --fix
npx expo install --check                     # jest-expo 가 남으면 --fix 를 한 번 더

# 2. 서드파티
pnpm add @hot-updater/react-native@1.2.9
pnpm add -D hot-updater@1.2.9 @hot-updater/{aws,expo,standalone}@1.2.9   # 서버 DB 마이그레이션 + 재배포를 같이 — CHANGELOG
pnpm add --save-exact @react-native-firebase/app@27.2.0 @react-native-firebase/messaging@27.2.0
pnpm add i18next@^27 react-i18next@^18       # fallbackLng 가 없으면 먼저 넣는다 — 27 은 기본값이 false 다
pnpm add tailwind-variants@^4                # twMergeConfig 를 쓰면 import 를 tailwind-variants/config 로
pnpm remove tailwind-merge                   # 코드에서 직접 import 하지 않을 때만

# 3. 확인 — 네이티브가 바뀌어 OTA fingerprint 가 바뀐다(스토어 빌드 필요)
pnpm run doctor && npx expo install --check && pnpm check-all
```

타이포 병합(0.0.1 부터 있던 버그 — `<Text color>` 가 크기·굵기를 잃는다):

```bash
#  src/styles/tv.ts · src/styles/tv.test.ts 를 템플릿에서 복사 — 타이포 유틸·토큰을 고쳤으면 tv.ts 의 이름도 맞춘다(테스트가 대조한다)
#  src 의 `from 'tailwind-variants'` 를 전부 `from '@/styles/tv'` 로
#  eslint.config.js 의 "tv 는 …" 블록을 복사(직접 import 를 error 로)
pnpm check-all
```

**글자 크기가 달라진다.** 색을 준 `<Text>` 는 RN 기본 14 로, 입력은 `text-size-md` 없이 그려지고 있었다.
그 상태에 맞춰 손본 여백·줄바꿈이 있으면 같이 본다 — `docs/ui.md` "클래스 병합".

safe area — 화면 루트를 `InsetView` 로(규칙은 `docs/ui.md` "safe area"). 템플릿 화면을 그대로 쓰고 있지 않으면 건드릴 것이 없다.

시스템 바(0.0.14 이후 바뀐 것):

```bash
npx expo install expo-status-bar expo-navigation-bar
pnpm remove react-native-edge-to-edge
#  app.config.ts: react-native-edge-to-edge 플러그인 → ['expo-navigation-bar', { enforceContrast: false }]
#  package.json: expo.doctor.reactNativeDirectoryCheck.exclude 블록 삭제
#  src/components/ui/screen-system-bars.tsx 와 src/app/_layout.tsx 를 템플릿에서 복사(SystemBars → StatusBar + NavigationBar)
npx expo prebuild
```

## v0.0.13 에서 올리기 — SDK 58 패치 · 패치 제거 (v0.0.14)

RN 0.88.0 → 0.88.1 이라 새 네이티브 빌드가 필요하다.

```bash
# 1. 패치 제거 — 버전에 묶여 있어 두면 2 가 ERR_PNPM_UNUSED_PATCH 로 실패한다
rm -rf patches
#    pnpm-workspace.yaml 에서 patchedDependencies 블록을 지운다

# 2. Expo 가 고정하는 것
npx expo install --fix
pnpm update @react-native/metro-config --depth Infinity   # RN 0.88.1 과 맞춘다(peer 경고)
npx expo install --check                                  # "Dependencies are up to date" 까지

# 3. Expo 밖
pnpm add @hot-updater/react-native@1.1.8
pnpm add -D hot-updater@1.1.8 @hot-updater/{aws,expo,standalone}@1.1.8

# 4. 재생성 — --no-clean 은 쓰지 않는다(apple-targets 크래시)
npx expo prebuild

# 5. (v0.0.14 에만 있던 임시 미러 — ENTERPRISE_REPOSITORY, plugins/with-rn-maven-mirror.ts,
#    with-plugin.ts 의 한 줄 — 는 프록시가 복구돼 0.0.15 에서 지웠다. 가져갔다면 셋 다 지운다)
```

## v0.0.12 에서 올리기 — SDK 58 (v0.0.13)

SDK 메이저 올림이라 새 네이티브 빌드가 필요하다. 순서대로.

```bash
# 1. Expo 가 고정하는 것
npx expo install expo@^58.0.0 --fix          # RN 0.88 · React 19.3 · gesture-handler 3 · 안전영역 5.10
npx expo install --check                      # "Dependencies are up to date" 까지

# 2. 패치 재타깃 — pnpm-workspace.yaml 의 두 줄을 새 버전으로, 파일도 같이
#    react-native@0.86.3 → 0.88.0 · expo-dev-menu@57.0.18 → 58.0.11 (두 패치 모두 그대로 적용된다)
pnpm patch react-native@0.88.0 --edit-dir /tmp/p && (cd /tmp/p && patch -p1 < patches/react-native@0.86.3.patch) && pnpm patch-commit /tmp/p

# 3. 푸시 스택 — RNFB 27 (SDK 58 scene AppDelegate 대응, Firebase 13 = SPM 전용)
pnpm add @react-native-firebase/app@27.1.0 @react-native-firebase/messaging@27.1.0 --save-exact
#    app.config.ts: useFrameworks 'static' → 'dynamic', RNFB 플러그인의 { ios: { disableSPM: true } } 제거
#    plugins/with-ios-plugin.ts($RNFirebaseDisableSPM 주입) 삭제, with-plugin.ts 의 pushEnabled 옵션 제거

# 4. OTA — hot-updater v1 (v0 는 RN 0.88 Android 에서 컴파일 안 됨). v0 서버와 호환되지 않는다.
pnpm add @hot-updater/react-native@1.1.3 && pnpm add -D hot-updater@1.1.3 @hot-updater/{aws,expo,standalone}@1.1.3
pnpm remove @expo/fingerprint
#    app.config.ts 플러그인 '@hot-updater/react-native' → '@hot-updater/expo'
#    src/lib/ota.ts = HotUpdater.init 인스턴스, lib/preloader/ota.ts 는 그 인스턴스를 쓴다 (템플릿 파일을 가져온다)

# 5. 코드 — SDK 58 breaking
#    _layout.tsx: <Stack initialRouteName> prop 제거(unstable_settings.anchor 만)
#    (tabs)/_layout.tsx: 'expo-router/unstable-native-tabs' → 'expo-router/native-tabs'
#    InteractionManager → requestIdleCallback / cancelIdleCallback
#    forwardRef<View> → ViewInstance, Ref<TextInput> → TextInputInstance
#    expo-build-properties: enableSceneSupport 삭제, enableProguardInReleaseBuilds → enableMinifyInReleaseBuilds
#    app.config.ts plugins 에 'expo-localization' 추가(--fix 가 요구)

# 6. 재생성
rm -rf ios android && npx expo prebuild
```

## v0.0.10 · v0.0.11 에서 올리기 — Expo 패치 버전과 RN 인스펙터 패치

둘 다 작다. Expo 패치 버전은 `expo-doctor` 가 알려주는 대로 올린다:

```bash
npx expo install --fix      # expo · expo-router · expo-constants · expo-build-properties · @expo/metro-runtime
npx expo-doctor             # 21/21
```

`pnpm-workspace.yaml` 에 `minimumReleaseAgeExclude` 가 있으면 새 버전을 거기 넣는다.

RN 패치(dev 전용 — Element Inspector 의 Touchables 토글이 앱을 리마운트하던 것)는 태그에서 파일을 그대로 받는다:

```bash
T=https://raw.githubusercontent.com/LESANF/react-native-template-lesa/v0.0.12
curl -fsSL "$T/patches/react-native@0.86.3.patch" -o "patches/react-native@0.86.3.patch"
curl -fsSL "$T/patches/README.md" -o patches/README.md
# pnpm-workspace.yaml 의 patchedDependencies 에:
#   react-native@0.86.3: patches/react-native@0.86.3.patch
pnpm install
grep -c useIsEnabled node_modules/react-native/Libraries/Pressability/PressabilityDebug.js   # 1 이상이면 적용
```

안 쓰면 안 넣어도 된다 — 인스펙터를 안 쓰는 프로젝트엔 차이가 없다.

## v0.0.9 에서 올리기 — Input · 탭 색 · 색 규칙

- **`Input` 의 `className` 대상이 바뀌었다.** 입력 자체가 아니라 감싸는 뷰(높이·테두리·배경)에 붙는다.
  `editable` 은 타입에서 빠졌다 — `disabled` 로 바꾼다. `hint`·`left`·`right` 가 새로 생겼다.
- **`constants/tab-bar.ts` 가 없어졌다.** 탭 라벨 색은 `useColors().tabActive`·`tabInactive` 로 읽는다.
  토큰은 `semantic.css` 의 `--color-tab-active`·`--color-tab-inactive`.
- **`colors.css` 는 원시색만, `semantic.css` 가 의미 토큰이다.** 브랜드 색을 이미 `colors.css` 의 의미
  토큰에 직접 넣었다면 원시색으로 옮기고 참조로 바꾼다. 둘 다 `@theme static`.
- **JS 에서 색을 읽던 곳은 `useColors()` 로.** `useCSSVariable` 직접 호출과 hex 리터럴은 lint error 가 된다.
  당장 못 고치는 파일은 `eslint.config.js` 의 `LEGACY_HEX_FILES` 에 넣고 줄여 간다.
- 그 외는 추가만이다: `UnderlineText`·`StrikethroughText`, `useDismissKeyboardOnBackground`(루트에서 호출),
  `useDebouncedValue`, `components/icons/icon.tsx`, `lib/dayjs`·`utils/format`, `constants/motion`,
  `../` import 금지 lint(warn).

## v0.0.7 · v0.0.8 에서 올리기 — pnpm 핀과 NSE

둘은 독립이다. pnpm 은 전부에 권하고, NSE 는 iOS 리치 푸시 이미지가 필요할 때만.

**pnpm.** `packageManager: pnpm@11.10.0` 이 corepack 심을 그 버전으로 내려 전역 pnpm 을 무력화한다.

```bash
# package.json: "packageManager" 줄을 지우고 아래를 넣는다
#   "engines": { "node": ">=22", "pnpm": ">=12" }
# .github/workflows/ci.yml: pnpm/action-setup 에 with: version: 12
pnpm -v   # 프로젝트 안에서 전역과 같은 버전이 나오면 끝. lockfile 형식은 11·12 동일
```

**NSE.** 파일은 손으로 옮기지 말고 그 태그에서 그대로 받는다.

```bash
T=https://raw.githubusercontent.com/LESANF/react-native-template-lesa/v0.0.9
mkdir -p targets/notification-service patches
for f in expo-target.config.js Info.plist NotificationService.swift; do
  curl -fsSL "$T/targets/notification-service/$f" -o "targets/notification-service/$f"; done
curl -fsSL "$T/patches/@bacons__apple-targets@4.0.6.patch" -o "patches/@bacons__apple-targets@4.0.6.patch"
curl -fsSL "$T/patches/README.md" -o patches/README.md
pnpm add @bacons/apple-targets@4.0.6
# pnpm-workspace.yaml 끝에:
#   patchedDependencies:
#     '@bacons/apple-targets@4.0.6': patches/@bacons__apple-targets@4.0.6.patch
# .gitignore 에:  targets/**/generated.entitlements
# app.config.ts 의 PUSH_PLUGINS 위에:
#   const nseEnabled = pushEnabled && existsSync('./targets/notification-service');
#   … 배열 첫 항목으로  ...(nseEnabled ? ['@bacons/apple-targets' as const] : []),
pnpm install
grep -c previousConfigurationList node_modules/@bacons/apple-targets/build/with-xcode-changes.js   # 1 이상이면 패치 적용
```

확인은 `firebase/` 를 채운 상태에서 prebuild 를 **두 번**(두 번째는 `--no-clean`) — 둘 다 `Finished prebuild`
여야 한다. 실기는 `<bundleId>.ImageNotification` 프로비저닝 프로필이 따로 필요하다. 테스트 이미지는
JPEG·PNG 로(SVG 는 첨부가 안 된다).

## v0.0.6 에서 올리기 — 한 줄

`expo-build-properties` 를 올린다. **푸시를 켜면 prebuild 가 실패하는 버그**가 있다.

```bash
npx expo install expo-build-properties   # ~57.0.20 이상으로
```

`pnpm-workspace.yaml` 에 `minimumReleaseAgeExclude` 가 있으면 새 버전을 거기 넣는다.
안 넣으면 pnpm 이 정책으로 막고 옛 버전에 머문다.

확인:

```bash
node -p "require('./node_modules/expo-build-properties/package.json').version"
```

## v0.0.4 · v0.0.5 에서 올리기 — 패치를 버린다

이 두 버전은 iOS 27 UIScene 을 **직접 패치**해서 해결했다. 공식이 나왔으니 지운다.

```bash
# 1. 패치 제거
rm -rf patches
#    pnpm-workspace.yaml 에서 patchedDependencies 블록을 지운다

# 2. 자체 플러그인 제거
rm plugins/with-ios-scene.ts
#    plugins/with-plugin.ts 에서 withIosScene import 와 호출 줄을 지운다

# 3. 의존성
npx expo install expo expo-build-properties   # expo ~57.0.23+, bp ~57.0.20+

# 4. app.config.ts 의 expo-build-properties 옵션에 한 줄
#      ios: { useFrameworks: 'static', enableSceneSupport: true },

# 5. 재생성
rm -rf ios && npx expo prebuild -p ios
```

확인 — 아래 둘이 나와야 한다.

```bash
/usr/libexec/PlistBuddy -c "Print :UIApplicationSceneManifest:UISceneConfigurations:UIWindowSceneSessionRoleApplication:0:UISceneDelegateClassName" ios/*/Info.plist
# → EXExpoAppSceneDelegate
grep -c "UIWindow(frame" ios/*/AppDelegate.swift
# → 0
```

## v0.0.3 이하에서 올리기 — Xcode 27 대응이 아예 없다

**Xcode 27(iOS 27 SDK)로 빌드하면 앱이 실행되지 않는다.** 빌드는 성공하고 실행에서 죽는다.

```
Application failed to launch: UIScene life cycle is required for apps built with this SDK.
```

위 "v0.0.4 · v0.0.5" 의 **3~5 단계만** 하면 된다(지울 패치·플러그인이 없다).

---

## 아이콘 배지가 어긋나 보이면 (v0.0.4 이하)

`app-icon-badge` 오버레이는 **1024×1024 고정**이고 `(0,0)` 에 합성된다. 아이콘이 그보다
크면 배너가 폭을 다 덮지 못하고 하단이 아닌 곳에 앉는다.

```bash
sips -z 1024 1024 assets/images/icon.png
```

`adaptive-icon.png` 은 **풀블리드가 아니라 여백 있는 foreground** 여야 한다 — Android
런처 마스크가 108dp 중 가운데 72dp 만 보장하므로 풀블리드는 가장자리가 잘린다.
아이콘 파이프라인이 두 산출물을 따로 내면 각각 쓴다.

---

## 옮긴 뒤 검증

```bash
npx expo install --check     # Dependencies are up to date
npx expo-doctor              # 전부 통과
CI=true pnpm run check-all   # lint · tsc · test
rm -rf ios && npx expo prebuild -p ios && npx expo run:ios
```

**푸시를 쓰면 `firebase/` 에 설정 파일을 넣은 상태로도 prebuild 를 돌려본다.** 파일이
없으면 푸시 경로가 비활성이라 그쪽 문제가 드러나지 않는다 — v0.0.6 이 그렇게 나갔다.

버전별 변경 내역은 [CHANGELOG.md](./CHANGELOG.md) 와
[릴리즈 노트](https://github.com/LESANF/react-native-template-lesa/releases).
