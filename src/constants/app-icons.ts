/**
 * 런처 아이콘 후보 — 키가 아이콘 이름이고 값은 `@bsky.app/expo-dynamic-app-icon` 플러그인 설정 그대로다.
 * 비우면 플러그인이 빠진다. 바꾼 뒤에는 prebuild 가 필요하다 — `docs/config.md`.
 */
export const APP_ICONS = {
  dark: {
    ios: './assets/images/app-icons/dark.png',
    android: { foregroundImage: './assets/images/app-icons/dark-adaptive.png' },
  },
  mono: {
    ios: './assets/images/app-icons/mono.icon',
    android: './assets/images/app-icons/mono.png',
  },
} as const;

export type AppIconName = keyof typeof APP_ICONS;

declare module '@bsky.app/expo-dynamic-app-icon' {
  interface Register {
    iconName: AppIconName;
  }
}
