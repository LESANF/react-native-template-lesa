import { readFileSync } from 'node:fs';
import path from 'node:path';

import { tv } from './tv';

// 이름의 출처는 CSS 다 — CSS 에 유틸·토큰을 추가하고 `tv.ts` 에 등록하지 않으면 여기서 깨진다.
const read = (file: string) => readFileSync(path.join(__dirname, file), 'utf8');
const composites = [...read('utilities/typography.css').matchAll(/^\s*\.(text-[\w-]+)\s*\{/gm)].map(
  m => m[1]
);
const tokenCss = read('tokens/typography.css');
const tokens = [...tokenCss.matchAll(/--((?:text|leading|tracking)-size-[\w-]+):/g)].map(m => m[1]);
const weights = [...tokenCss.matchAll(/--font-weight-([\w-]+):/g)].map(m => `font-${m[1]}`);
const prefixed = (prefix: string) => tokens.filter(name => name.startsWith(prefix));
const fontSizes = [...composites, ...prefixed('text-size-')];

const merge = (classes: string) => tv({ base: classes })();

describe('tv 병합 설정', () => {
  it('CSS 에서 이름을 읽는다', () => {
    expect(composites.length).toBeGreaterThan(0);
    expect(tokens.length).toBeGreaterThan(0);
    expect(weights.length).toBeGreaterThan(0);
  });

  it.each(fontSizes)('%s 는 색과 함께 남는다', name => {
    expect(merge(`text-foreground ${name}`)).toBe(`text-foreground ${name}`);
    expect(merge(`${name} text-primary`)).toBe(`${name} text-primary`);
  });

  it.each([
    ['글자 크기', fontSizes],
    ['행간', prefixed('leading-size-')],
    ['자간', prefixed('tracking-size-')],
    ['굵기', weights],
  ])('%s 는 뒤의 것이 이긴다', (_, names) => {
    const pairs = names.flatMap(a => names.filter(b => b !== a).map(b => [a, b]));
    expect(pairs.length).toBeGreaterThan(0);
    expect(pairs.filter(([a, b]) => merge(`${a} ${b}`) !== b)).toEqual([]);
  });
});
