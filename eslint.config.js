// https://docs.expo.dev/guides/using-eslint/
const path = require('node:path');
const process = require('node:process');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const betterTailwindcss = require('eslint-plugin-better-tailwindcss');

/**
 * import 경로 패턴. flat config 는 **같은 rule 키를 쓰는 블록 중 마지막 것만 적용**하므로
 * 더 좁은 스코프 블록이 이것을 다시 넣어야 한다 — 안 넣으면 조용히 사라진다.
 */
const IMPORT_PATTERNS = [
  {
    regex: '^\\.\\./',
    message: '상위 폴더 상대경로 대신 @/ alias 를 쓰세요. 같은 폴더(./)는 허용합니다.',
  },
  {
    regex: '^@/components/ui/.+',
    message: 'ui 컴포넌트는 barrel 경유 권장: @/components/ui',
  },
  {
    regex: '^@/api$',
    message: 'api 전역 barrel 금지 — 필요한 concern 파일을 직접 import 하세요.',
  },
  {
    regex: '^@/api/(?!.*(?:requests|queries|mutations|types)$).+',
    message:
      'api barrel 금지 — @/api/<concern>/.../(requests|queries|mutations|types) 를 직접 import 하세요.',
  },
];

/**
 * 색 가드레일 — 값은 src/styles/tokens 의 CSS 에만 둔다(docs/colors-in-js.md).
 * flat config 는 같은 rule 키를 쓰는 블록 중 마지막 것만 적용한다. 아래 블록은 파일 끝에 둔다.
 */
const HEX_COLOR = {
  selector: 'Literal[value=/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/]',
  message:
    'hex 색을 직접 적지 않습니다 — className 토큰(bg-primary 등)이나 useColors() 를 쓰세요. 없는 색이면 src/styles/tokens 에 먼저 추가합니다.',
};
const CSS_VARIABLE_READS = [
  {
    selector: "ImportSpecifier[imported.name='useCSSVariable']",
    message:
      'CSS 변수는 useColors()(@/lib/theme/use-colors) 로 읽습니다 — 거기에 색을 추가해 쓰세요.',
  },
  {
    selector: "MemberExpression[property.name='getCSSVariable']",
    message: 'getCSSVariable 은 테마 전환을 따라가지 않습니다 — useColors() 를 쓰세요.',
  },
];
/** 템플릿 시절 hex 가 남은 파일. 여기에 추가하지 않는다 — 화면을 바꿀 때 뺀다. */
const LEGACY_HEX_FILES = [
  'src/components/ui/net-log-fab.tsx',
  'src/features/home/home-screen.tsx',
  'src/features/menu-2/menu-2-screen.tsx',
  'src/features/splash/splash-screen.tsx',
];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*', '.tmp-*/'],
  },

  // ── Tailwind/Uniwind 클래스 검증 ──────────────────────────────────
  // entryPoint = 토큰 진입점(global.css). 잘못된 클래스/중복 공백 등 잡음.
  {
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: {
      'better-tailwindcss': {
        entryPoint: path.resolve(process.cwd(), './src/global.css'),
      },
    },
    rules: {
      ...betterTailwindcss.configs.recommended.rules,
      'better-tailwindcss/no-unnecessary-whitespace': 'warn',
      'better-tailwindcss/no-unknown-classes': 'off', // 커스텀 유틸(text-display 등) 오탐 방지
      'better-tailwindcss/enforce-consistent-class-order': 'off', // 포맷터가 처리
      'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
    },
  },

  // 구조적 이름은 app · features · providers 셋뿐. 나머지 폴더는 전부 shared 계층이다.
  // error = 구조 사고(역방향 의존) / warn = 가시화만.
  //
  // **두 severity 는 두 rule 키로 갈라야 한다.** `no-restricted-imports` 는 패턴별,
  // `import/no-restricted-paths` 는 zone 별 severity 를 지원하지 않고, 같은 키를 쓰는
  // 블록은 마지막 것만 적용된다. 그래서 error(providers)는 `import/no-restricted-paths`,
  // warn(나머지)은 `no-restricted-imports` 로 고정한다.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'warn',
        {
          patterns: [
            ...IMPORT_PATTERNS,
            {
              regex: '^@/features/[^/]+$',
              message:
                'feature barrel 비권장 (Metro는 트리셰이킹을 안 합니다) — 전체 경로로 import 하세요.',
            },
          ],
        },
      ],
    },
  },

  // shared → features. 대개 배치를 다시 보라는 신호다. 정말 shared 가 도메인을 알아야 하면
  // registry 로 뒤집는다 — `lib/deep-link` 의 spec 테이블이 그 예다.
  {
    files: ['src/!(app|features|providers)/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'warn',
        {
          patterns: [
            ...IMPORT_PATTERNS,
            {
              regex: '^@/features/',
              message: 'shared 계층은 features를 모릅니다 — 도메인 무관 코드만 둡니다.',
            },
          ],
        },
      ],
    },
  },

  // providers 역류는 조립 순서가 깨진 것이라 error 로 막는다. 이 키를 쓰는 블록은 여기뿐이다.
  // app 은 소비해야 하고 providers 끼리는 조립하므로 둘은 target 에서 뺀다.
  {
    files: ['src/!(app|providers)/**/*.{ts,tsx}'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/!(app|providers)/**',
              from: './src/providers',
              message: 'providers는 루트 조립 전용 — app/_layout 만 소비합니다.',
            },
          ],
        },
      ],
    },
  },

  // cross-feature 결합 가시화 — features 안에서 다른 feature 절대경로 import 시 warn
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'warn',
        {
          patterns: [
            ...IMPORT_PATTERNS,
            {
              regex: '^@/features/',
              message:
                'cross-feature 결합 — 공용이면 components/ui 로 승격(Rule of Three), 아니면 의도적 수용인지 확인하세요.',
            },
            {
              regex: '^@/lib/api/query-client$',
              message:
                'features 에서는 useQueryClient() 를 사용하세요. queryClient direct import 는 non-React bootstrap/preloader 전용입니다.',
            },
          ],
        },
      ],
    },
  },

  // tv 는 병합기 설정이 든 `@/styles/tv` 로만. 위 warn 들과 severity 가 달라 TS 쪽 키를 쓴다 — 이 키를 쓰는 블록은 여기뿐이다.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/styles/tv.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^tailwind-variants(/|$)',
              message:
                "tv 는 '@/styles/tv' 에서 가져옵니다 — 타이포 유틸·크기 토큰이 병합기에 등록돼 있습니다(docs/ui.md).",
            },
          ],
        },
      ],
    },
  },

  // ── 색 가드레일 — docs/colors-in-js.md. 같은 키를 쓰는 좁은 블록 둘이 예외를 덮어쓴다.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: { 'no-restricted-syntax': ['error', HEX_COLOR, ...CSS_VARIABLE_READS] },
  },
  {
    files: ['src/lib/theme/use-colors.ts'],
    rules: { 'no-restricted-syntax': ['error', HEX_COLOR, CSS_VARIABLE_READS[1]] },
  },
  {
    files: LEGACY_HEX_FILES,
    rules: { 'no-restricted-syntax': ['error', ...CSS_VARIABLE_READS] },
  },
]);
