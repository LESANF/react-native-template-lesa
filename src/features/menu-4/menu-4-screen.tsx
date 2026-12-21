import { Link } from 'expo-router';

import { InsetView, Pressable, Text, View } from '@/components/ui';

export function Menu4Screen() {
  return (
    <InsetView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <View className="flex-1 gap-3 p-4">
        <Text variant="heading-lg">Menu 4</Text>
        <Text color="muted">동적 라우트 예시 — 상세는 [id].tsx 가 받는다.</Text>
        <Link href="/menu-4/1" asChild>
          <Pressable className="rounded-xl border border-border bg-card p-4">
            <Text>예시 상세 /menu-4/1 →</Text>
          </Pressable>
        </Link>
      </View>
    </InsetView>
  );
}
