# UI · 디자인 시스템

`components/ui` · `styles` · 토큰 · 다크모드 · 배럴 규칙. 결정 이력은 `decisions.md`.

## 파일 지도

```
components/ui/          배럴 진입점(index.ts) — 화면은 여기서만 import 한다
  button · text · input · image · pressable · toast · popup · dimmed
  button-dock · inset-view · error-fallback · screen-system-bars · net-log-fab(dev)
components/icons/       코드형 SVG(탭 아이콘 등). ui 배럴에 넣지 않는다
styles/tokens/          colors.css(primitive) · semantic.css · typography.css — CSS @theme 이 단일 출처
styles/utilities/       유틸리티 계층
styles/tv.ts            `tv` — 타이포 이름을 병합기에 등록한 tailwind-variants. 컴포넌트는 여기서만 import 한다
global.css              토큰·유틸리티 진입점. metro 의 cssEntryFile
```

## 채우는 곳 (TODO(앱))

| 어디                                        | 무엇                                                             |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `styles/tokens/colors.css` · `semantic.css` | 브랜드 팔레트. primitive 를 바꾸면 semantic 이 따라온다          |
| `styles/tokens/typography.css`              | 브랜드 타이포. 폰트 파일은 `app.config` `expo-font`(브랜드 자산) |

## 확정 결정 — 스타일링 (2026-06-16)

### Stack

Uniwind (free, MIT) + Tailwind v4 + tailwind-variants 4(병합 테이블 내장 — `tailwind-merge` 는 의존성이 아니다).
Metro: `withUniwindConfig(config, { cssEntryFile: './src/global.css' })`.
No babel plugin needed. `eslint-plugin-better-tailwindcss` (entryPoint =
global.css) for class validation; `.vscode/settings.json` silences
`@theme` unknown-at-rule warnings + enables tv()/className intellisense.

### 3-layer tokens (coinez/Figma-aligned)

```
src/styles/tokens/colors.css       primitive (@theme --color-gray-500 ...)
src/styles/tokens/semantic.css     semantic  (@theme --color-text-primary: var(--color-gray-900))
src/styles/tokens/typography.css   font size/weight/leading/tracking
src/styles/utilities/typography.css @layer utilities { .text-heading-lg {...} }  (Figma text styles 1:1)
src/global.css                     entry — @import tailwindcss/uniwind + the 4 above
```

### Single source of truth = CSS `@theme` (NOT a JS object)

VERIFIED the hard way (2026-06-16): a JS `colors.ts` fed via Tailwind
`@config` does NOT work for a semantic design system. Tailwind v4
`@config` colors are inlined into utilities (`bg-brand-500` → hex) but are
NOT emitted as CSS variables, so `semantic.css`'s `var(--color-brand-600)`
resolves to nothing → semantic tokens + dark mode break. Proof: web-export
CSS showed `--color-text-brand: var(--color-brand)` with `--color-brand`
never defined. So colors live in CSS `@theme` (the documented Uniwind way),
which emits both the utility AND the `--color-*` variable that semantic
references and dark mode overrides.

REJECTED paths: `@config` + colors.ts (breaks semantic — proven);
generation script colors.ts→css (custom anti-pattern, user rejected);
Obytes-style duplicate colors.js + @theme (two hand-synced sources).

### Usage rules

- Static styling: ALWAYS `className` / `variant` prop.
  `<Text variant="heading-lg" color="brand">` or
  `className="bg-bg-primary text-text-primary"`.
- Text component: `tv()`(`@/styles/tv`) maps variant→utility class,
  color→semantic token. className still works (2-way).
- JS color value (SVG, Lottie, Reanimated interpolation — the rare
  exception): `useColors()` from `lib/theme/use-colors`, never a hex
  literal or a direct `useCSSVariable` (both ESLint errors). Token layout,
  dark handling and rejected alternatives: `docs/colors-in-js.md`.

### 클래스 병합 — `tv` 는 `@/styles/tv` (2026-12-21)

`tailwind-variants` 의 병합기는 **CSS 를 읽지 않고 클래스 이름만 본다.** `text-` 는 Tailwind 에서
크기와 색이 같이 쓰는 접두사라, 병합기가 아는 크기 이름(`xs`·`sm`·`lg` …)이 아니면 전부 색으로 분류한다.
이 템플릿의 타이포는 이름이 자체 것이다 — 합성 유틸 `text-body`·`text-heading-lg`(`utilities/typography.css`)와
토큰 `text-size-*`·`leading-size-*`·`tracking-size-*`·`font-regular`(`tokens/typography.css`).
등록하지 않으면 `text-body` 와 `text-muted-foreground` 가 "같은 색 자리"로 충돌해 **하나가 조용히 사라진다.**

실제로 2026-06-17 부터 2026-12-21 까지 그랬다. `<Text color="muted">` 는 타이포 클래스를,
기본 `<Text>` 는 `text-foreground` 를, `Input` 은 `text-size-md` 를 잃고 있었다(조합 4,072개 중 483개).

세 겹으로 막는다.

| 무엇                                               | 어디                                                                  |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| 이름을 병합기 theme 에 등록한 `tv` 하나            | `src/styles/tv.ts`(`createTV` + `twMergeConfig.extend.theme`)         |
| `tailwind-variants` 직접 import = ESLint **error** | `eslint.config.js`(`src/styles/tv.ts` 만 예외)                        |
| CSS 의 이름과 등록이 어긋나면 실패                 | `src/styles/tv.test.ts` — 두 typography CSS 에서 이름을 읽어 대조한다 |

**타이포 유틸·토큰을 추가할 때** — `size-` 로 시작하는 토큰과 `--font-weight-*` 의 기본 이름(`medium`·`bold` 등)은
그대로 된다. 그 밖의 이름(새 합성 유틸, 새 굵기 이름)은 `tv.ts` 에 넣는다. 빠뜨리면 테스트가 알려준다.
색 토큰(`--color-*`)은 등록이 필요 없다 — 병합기가 모르는 `text-*`·`bg-*` 를 색으로 보는 것이 그쪽에는 맞다.

한 가지 따라오는 동작: 병합기는 크기 클래스가 행간도 정한다고 본다(Tailwind 기본 `text-sm` 이 그렇다).
그래서 `leading-*` 은 **크기 클래스 뒤에** 써야 남는다 — `text-body leading-6` 은 둘 다, `leading-6 text-body` 는 `text-body` 만.

### Verified

type-check + lint + cold-cache production `expo export` (CI path) all
green: exit 0, 0 resolution errors, 0 warnings, bundle produced. Semantic
`var()` chains resolve to real values (confirmed in web-export CSS).

### Status (updated 2026-06-17)

- Dark mode — DONE (2026-06-16). `@variant light` / `@variant dark` in
  semantic.css override the semantic vars (primitive fixed); control via
  Uniwind `setTheme` + MMKV persist (`lib/theme/selected-theme`) + nav
  `ThemeProvider`. Verified in sim (light/dark both). See "App Shell" section.
- Real palette — still a neutral starter (brand orange + gray + system).
  Swap per project/Figma (#18).

## 배럴 · 컴포넌트 승격

### Barrel policy (fact-checked 2026-06-11)

Facts:

- Expo import/export tree shaking is experimental (SDK 52+) and opt-in via
  `EXPO_UNSTABLE_METRO_OPTIMIZE_GRAPH=1` +
  `EXPO_UNSTABLE_TREE_SHAKING=1`, production-only. This template does not
  rely on it by default. (docs.expo.dev/guides/tree-shaking)
- Therefore a barrel import still pulls its dependency graph into the bundle
  unless that experimental path is explicitly enabled and verified.
  Callstack's official guide rates "Avoid Barrel Exports" as impact:
  CRITICAL (callstackincubator/agent-skills).
- Platform shaking is per-file: `Platform` must be imported directly from
  `react-native` in the file using `Platform.OS` / `Platform.select`. Do not
  re-export `Platform` from `components/ui`, or platform-only branches will
  not be removed.
- Web intuition does not transfer: Vite/Webpack tree-shake by default,
  Metro does not. This is a design trade (Metro optimizes dev speed).

Policy (differential, cost-proportional):

- ✅ ONE allowed barrel: `components/ui/index.ts` (design system entry).
  Safe because: dependency leaf (no cycles possible), small and
  mostly-all-used (nothing to shake), auto-optimized if experimental
  tree shaking is enabled later.
  Guardrails: no optional heavy library re-exports; heavy components
  (charts, webview, maps, carousels, icons, etc.) are imported directly or
  promoted intentionally later.
- ✅ RN visual primitives are re-exported from `components/ui` to keep
  screen imports consistent: `View`, `ScrollView`, `FlatList`,
  `SectionList`, `ActivityIndicator`, and `useWindowDimensions`. Types are
  not re-exported; import them from their source package with `import type`
  when needed. RN core is already in the app; this is a governance choice,
  not a new dependency.
- ✅ `SafeAreaView = withUniwind(...)` is allowed in `components/ui`
  because `react-native-safe-area-context` is already installed and the
  wrapper gives className support.
- ✅ `StyledSvg = withUniwind(Svg)` is allowed in `components/ui` now that
  `react-native-svg` is installed. `.svg` file imports are handled by
  `react-native-svg-transformer` in `metro.config.js`, not by app.config.
- ❌ Excluded from `components/ui`: `Platform` (platform shaking needs direct
  import), `TouchableOpacity` (use our `Pressable`), `Animated`/`Easing`
  (prefer Reanimated), and app-specific wrappers like WebView.
- ❌ Banned: index.ts barrels in features/**, lib/**, hooks/**
  (screen↔store↔components cycles break HMR), and any barrel
  re-exporting optional external libraries (icons etc. — import directly).
- ESLint enforces both directions: no deep imports into components/ui/*,
  no index.ts in banned zones.

### Component promotion — Rule of Three

Components are born inside a feature. Second usage elsewhere: tolerate
duplication. Third usage: promote to components/ui + add one line to the
barrel. Consumers always import from '@/components/ui', so post-promotion
churn is zero.

## 탭 아이콘 교체 — 4단계

1. `assets/icons/tabs/<name>.svg` 를 넣는다 (32×32 viewBox, 단색 path, `fill="black"`).
2. `pnpm icons:tabs` → `<name>.png/@2x/@3x`(기본색)와 `<name>-selected*`(선택색) 6장이 생성된다.
   NativeTabs(iOS 26·Android)가 이 PNG 쌍을 쓴다. 색은 `scripts/gen-tab-icons.sh` 상단 두 값.
3. `components/icons/tabs.tsx` 에 같은 path 로 SVG 컴포넌트를 추가한다 — NativeTabs 를 못 쓰는
   fallback 커스텀 탭바가 `color` prop 으로 칠한다.
4. `constants/tab-routes.ts` 의 `tabRoutes`(순수 데이터)와 `constants/tabs.ts` 의 `tabs`
   (아이콘 매핑)에 한 줄씩 추가한다.

**폴더 탭은 그 폴더에 `_layout.tsx` 가 있어야 등록된다** — 없으면 조용히 빠진다.

순수 route 데이터를 `tab-routes.ts` 로 분리한 이유: 아이콘 없이 읽어야 하는 곳(딥링크 matcher,
네비게이션 유틸)이 `tabs.ts` 의 SVG·PNG import 를 끌고 오지 않게 하려는 것이다.

## i18n — 단일 언어로 시작해 나중에 다국어로

`src/lib/i18n` 은 `resources` 가 비어 있는 상태로 셋업돼 있다. 그러면 `t('안녕하세요')` 가
`'안녕하세요'` 를 그대로 반환하므로, **화면에는 한국어를 바로 적고 번역 파일은 만들지 않는다.**

```tsx
<Text>{t('안녕하세요')}</Text>
```

다국어가 필요해지는 날 JSX 는 한 줄도 안 바꾼다:

```ts
import en from '@/translations/en.json';
resources: { ko: ..., en: { translation: en } }
// 이후 changeLanguage('en') 하면 같은 <Text> 가 매핑된 영어로 나온다
```

- `USE_DEVICE_LANGUAGE` 를 `true` 로 바꾸면 디바이스 언어를 따라간다(기본 off, 단일 언어면
  켜도 결과가 같다). `expo-localization` 의존성은 이미 있다.
- `keySeparator` · `nsSeparator` 를 `false` 로 둔 이유: 한국어 문장의 `.` `:` 를 중첩키·
  네임스페이스로 오해하지 않게 한다(`'확인.'` 이 깨지지 않게).
- `resources` 에 없는 언어는 `fallbackLng` 가 받는다.

## safe area — `InsetView` 를 쓴다

`components/ui` 의 `InsetView` 는 inset 을 **일반 `View` 의 스타일로** 적용한다.
`react-native-safe-area-context` 의 네이티브 `SafeAreaView` 는 쓰지 않는다.
이름을 `SafeArea` 로 하지 않은 이유: 라이브러리의 `SafeAreaView` 와 혼동된다.

```tsx
<InsetView className="flex-1 bg-background" edges={['top', 'left', 'right']}>   // 탭 안의 화면
<InsetView edges={{ bottom: 'maximum' }} minInsets={{ bottom: 16 }} />  // 최소 16, inset 이 크면 inset
<InsetView edges={['bottom']} mode="margin" />
```

| prop        |                                                                       |
| ----------- | --------------------------------------------------------------------- |
| `edges`     | 배열(`['top']`) 또는 레코드(`{ top: 'additive' }`). 기본은 네 변 전부 |
| `mode`      | `'padding'`(기본) · `'margin'`                                        |
| `minInsets` | 변별 최소값. `additive` 면 더하고 `maximum` 이면 `Math.max`           |

**탭 안의 화면은 `edges={['top', 'left', 'right']}` 로 쓴다.** 하단 inset 은 탭바가 이미 먹는다
(`custom-tabs-layout` 의 `height: TAB_BAR_HEIGHT + insets.bottom`). `bottom` 을 또 주면
이중 여백이 된다. 좌우를 빼지 않는 이유: iPhone Duo 펼침·가로 모드에서 `insets.left/right` 가
0 이 아니다(SDK 58 변경 노트). 탭바 자체는 `paddingLeft/Right` 로 좌우 inset 을 먹는다.

**모든 화면의 루트가 `InsetView` 다**(2026-12-21, splash 만 예외 — 전체 화면이 의도다).
배경색은 `InsetView` 에 준다 — 그래야 상태바 뒤까지 칠해진다.

| 화면 위치                        | `edges`                                                                |
| -------------------------------- | ---------------------------------------------------------------------- |
| 탭 안(탭의 하위 스택 포함)       | `['top', 'left', 'right']`                                             |
| 루트 스택(탭 밖)                 | 기본값(네 변)                                                          |
| 하단에 `ButtonDock` 이 있는 화면 | `['top', 'left', 'right']` — 하단 inset 은 `ButtonDock` 이 직접 먹는다 |
| 네이티브 헤더를 켠 화면          | `['bottom']` — 상단은 헤더가 먹는다(`app/dev/network-logger`)          |

**화면 여백(`p-4`)은 `InsetView` 가 아니라 그 안의 뷰에 준다.** `InsetView` 는 inset 을 인라인 스타일로 넣고,
인라인 스타일은 같은 변의 className padding 을 덮는다 — `InsetView` 에 `p-4` 를 같이 주면 inset 이 있는 변의
16 이 사라져 내용이 상태바에 붙는다. 스크롤 화면은 `contentContainerClassName` 에, 나머지는 안쪽 `View` 에 준다.

```tsx
<InsetView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
  <View className="flex-1 gap-3 p-4">…</View>
</InsetView>
```

### 왜 네이티브 SafeAreaView 를 안 쓰나

React Navigation 문서가 명시한다 — _"If a screen containing safe area is animating, it
causes jumpy behavior."_ 네이티브 `SafeAreaView` 는 영역을 네이티브 쪽에서 재서 padding 을
넣는데, 화면이 애니메이션하는 동안 다시 측정되어 탭 전환·빠른 재시작에서 덜컹거린다.
실측으로 확인한 증상이다.

`react-native-safe-area-context` 자체 문서는 반대로 `SafeAreaView` 를 권장하지만(마운트
시 깜빡임이 없다는 이유), 그 이점은 **`SafeAreaProvider` 에 `initialWindowMetrics` 를
넘기면 훅에서도 얻는다** — `providers/app-providers.tsx` 가 이미 그렇게 한다. inset 이
첫 렌더에 동기로 들어오므로 마운트 깜빡임이 없고, 네이티브 재측정도 없다.

**둘을 섞지 않는다.** 같은 문서가 _"Using both SafeAreaView component and
useSafeAreaInsets hook together can cause flickering as they may update at different
times"_ 라고 경고한다. 그래서 배럴에서 `SafeAreaView` export 를 뺐다.

## UI 원칙 — 참조 앱(carhartt, 2026-09)에서 확인한 것

- **Figma 값은 한 노드가 아니라 인스턴스 분포로 검증한다.** 컴포넌트가 아닌 잔재와 잘못 그린
  variant 가 섞여 있다. 버튼 높이 하나를 정할 때도 앱 화면의 인스턴스 수백 개를 세서 정했다.
- **텍스트와 입력의 높이는 감싸는 뷰가 갖는다.** `TextInput` 에 행간을 주면 안드로이드가 글자를 줄
  상자 아래로 밀어 옆 슬롯과 어긋난다. 입력에는 글꼴·크기만, 높이·테두리는 wrapper — `Input` 이 그 예다.
- **플랫폼별 픽셀 보정 전에 구조로 푼다.** 취소선을 `top: 50%` 에 두께 절반만큼 올려 중앙에 두면
  iOS·안드로이드 분기가 필요 없다(`StrikethroughText`).
- **글자 장식(`textDecorationLine`)은 쓰지 않는다.** 두께·색을 못 정하고 플랫폼마다 위치가 다르다.
  `UnderlineText`·`StrikethroughText` 가 뷰로 그린다. `Button` 의 `link` 는 아직 `underline` 클래스다 —
  쓰임이 생기면 `UnderlineText` 로 바꾼다.
- **행간은 폰트 메트릭 이상.** 안드로이드는 텍스트 상자 밖 글자를 잘라낸다. 내장 폰트를 넣으면
  ascent+descent 비율(Inter 1.21em, Pretendard 1.19em)을 재고 행간을 그 이상으로 둔다. 이 템플릿은
  시스템 폰트에 1.25·1.5 배율이라 이미 안전하다.
- **아이콘은 `components/icons/icon.tsx` 를 바탕으로 만든다.** `onPress` 를 주면 버튼이 되고 `hitSlop`
  기본 16. 공통 아이콘은 `components/icons/`, 한 도메인 전용은 `components/<도메인>/icons/`.
- **`dayjs` 는 `@/lib/dayjs` 로 가져온다.** 로케일을 그 모듈이 한 번 건다. `utils/format` 은 로케일
  중립 표기만 — 통화·전화번호·주소는 앱이 자기 규칙으로 추가한다.
- **애니메이션 시간·곡선·스프링은 `constants/motion`.** `css.create` 는 `cssEasing`, `withTiming` 은
  `workletEasing`.

## 거부된 대안 (다시 제안하지 말 것)

- 네이티브 `SafeAreaView`(react-native-safe-area-context) → 화면 애니메이션 중 재측정으로
  탭 전환에서 덜컹거린다(위 "safe area"). 배럴 export 도 뺐다 — 훅과 섞이면 깜빡인다.
- 컴포넌트 이름 `SafeArea` → 라이브러리 `SafeAreaView` 와 혼동된다. `InsetView` 로 확정.
- `react-native`의 `SafeAreaView` → deprecated, iOS 전용.
- 타이포 병합 충돌을 컴포넌트에서 푸는 것(클래스 순서 바꾸기 · `!` 붙이기 · `twMerge: false`) → 원인은 병합기가
  이름을 모르는 것이다. 한 군데를 고치면 다음 컴포넌트에서 다시 난다. 등록은 `styles/tv.ts` 한 곳(위 "클래스 병합").
- 타이포 유틸을 `text-` 밖 이름(`type-body` 등)으로 바꾸기 → 충돌은 없어지지만 병합도 없어진다.
  `className="type-heading-lg"` 로 variant 를 덮을 수 없게 된다.

- 토큰을 JS 객체로 → CSS `@theme` 이 단일 출처. Tailwind v4 의 `@config` 는 semantic 계층에
  동작하지 않는다(위 "Single source of truth").
- `colors.ts → css` 생성 스크립트 → 커스텀 안티패턴, 사용자 거부.
- JS 에 hex 직접 기입 · 폴백 hex → `docs/colors-in-js.md` "거부된 대안".
- 우리 버전의 프리미티브 재작성 → `components/ui` 배럴이 RN 시각 프리미티브를 re-export 한다.
- jp `pressable`(pull-to-refresh 결합) · jp `image` CDN 리사이즈 → 자사 종속.

## 검증 상태

`check-all`(lint + tsc + jest) 로 클래스 검증(`eslint-plugin-better-tailwindcss`)과 병합 등록 대조(`styles/tv.test.ts`)까지 돈다.
시감(다크모드 전환·Dimmed blur·토큰 적용)은 시뮬 QA 몫.
