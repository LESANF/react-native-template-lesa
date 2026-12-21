import {
  AppIcon,
  getAppIcon,
  resetAppIconAsync,
  setAppIconAsync,
} from '@bsky.app/expo-dynamic-app-icon';
import { useState } from 'react';
import { Platform } from 'react-native';

import { InsetView, Pressable, ScrollView, Text, toast, View } from '@/components/ui';
import { APP_ICONS, type AppIconName } from '@/constants/app-icons';
import { COLOR_SCHEMES, useSelectedTheme } from '@/lib/theme/selected-theme';

const LABELS: Record<string, string> = {
  light: '라이트 ☀️',
  dark: '다크 🌙',
  system: '시스템 ⚙️',
};

// 이 플랫폼용 파일이 있는 후보만. null 은 기본 아이콘이다.
const ICON_CHOICES: readonly (AppIconName | null)[] = [
  null,
  ...(Object.keys(APP_ICONS) as AppIconName[]).filter(name => Platform.OS in APP_ICONS[name]),
];

function AppIconSection() {
  const [current, setCurrent] = useState(getAppIcon);

  const select = async (name: AppIconName | null) => {
    try {
      await (name ? setAppIconAsync(name) : resetAppIconAsync());
    } catch (error) {
      toast.show({ type: 'error', text1: error instanceof Error ? error.message : String(error) });
    }
    setCurrent(getAppIcon());
  };

  return (
    <>
      <Text variant="heading-sm" color="muted">
        앱 아이콘
      </Text>
      <View className="overflow-hidden rounded-2xl border border-border bg-card">
        {ICON_CHOICES.map((name, i) => (
          <View key={name ?? 'default'}>
            {i > 0 ? <View className="h-px bg-border" /> : null}
            <Pressable
              accessibilityRole="button"
              onPress={() => select(name)}
              className="flex-row items-center gap-3 p-4">
              <AppIcon name={name} size={40} />
              <Text className="flex-1">{name ?? '기본'}</Text>
              {current === name ? <Text color="primary">●</Text> : null}
            </Pressable>
          </View>
        ))}
      </View>
      {Platform.OS === 'android' ? (
        <Text color="muted">앱을 연 아이콘을 바꾸면 백그라운드로 나갈 때 바뀝니다.</Text>
      ) : null}
    </>
  );
}

export function SettingsScreen() {
  const { selectedTheme, setSelectedTheme } = useSelectedTheme();

  return (
    <InsetView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <ScrollView className="bg-background" contentContainerClassName="gap-3 p-4">
        <Text variant="heading-sm" color="muted">
          테마
        </Text>
        <View className="overflow-hidden rounded-2xl border border-border bg-card">
          {COLOR_SCHEMES.map((scheme, i) => (
            <View key={scheme}>
              {i > 0 ? <View className="h-px bg-border" /> : null}
              <Pressable
                accessibilityRole="button"
                onPress={() => setSelectedTheme(scheme)}
                className="flex-row items-center justify-between p-4">
                <Text>{LABELS[scheme]}</Text>
                {selectedTheme === scheme ? <Text color="primary">●</Text> : null}
              </Pressable>
            </View>
          ))}
        </View>
        {ICON_CHOICES.length > 1 ? <AppIconSection /> : null}
      </ScrollView>
    </InsetView>
  );
}
