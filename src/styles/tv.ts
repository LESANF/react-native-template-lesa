import { createTV, type TWMergeConfig } from 'tailwind-variants/config';

export type { VariantProps } from 'tailwind-variants/config';

/** `utilities/typography.css` 의 합성 타이포 이름. 유틸을 추가하면 여기에도 넣는다 — `tv.test.ts` 가 CSS 와 대조한다. */
const TYPOGRAPHY = ['display', 'heading-lg', 'heading-sm', 'body-lg', 'body', 'label'];

// `tokens/typography.css` 의 `--text-size-*` · `--leading-size-*` · `--tracking-size-*`.
const isSizeToken = (value: string) => value.startsWith('size-');

// 병합기는 CSS 가 아니라 이름만 본다 — 등록하지 않은 `text-*` 는 색으로 분류돼 `text-<color>` 와 만나면 하나가 사라진다.
const twMergeConfig = {
  extend: {
    theme: {
      text: [...TYPOGRAPHY, isSizeToken],
      leading: [isSizeToken],
      tracking: [isSizeToken],
      // `--font-weight-*` 중 `medium`·`bold` 는 기본값이 안다. `regular` 는 글꼴 패밀리로 오분류된다.
      'font-weight': ['regular'],
    },
  },
} satisfies TWMergeConfig;

export const tv = createTV({ twMergeConfig });
