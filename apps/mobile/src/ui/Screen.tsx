import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SampleBanner } from '@/features/shared';
import { useT } from '@/lib/store';
import { Txt } from './primitives';
import { createStyles, space, useColors } from './theme';

const useStyles = createStyles((c) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.bg },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      paddingTop: space.sm,
      paddingBottom: space.md,
    },
    content: { paddingHorizontal: space.lg, paddingBottom: 110, gap: space.lg },
    iconButton: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.surface,
    },
    fab: {
      position: 'absolute',
      bottom: space.lg,
      end: space.lg,
      width: 58,
      height: 58,
      borderRadius: 19,
      backgroundColor: c.primary,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: c.primary,
      shadowOpacity: 0.35,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    },
  }),
);

/** Tab screen: title row with settings, scrolling content, and the "add transaction" button. */
export function Screen({
  title,
  children,
  fab = true,
}: {
  title: string;
  children: ReactNode;
  fab?: boolean;
}) {
  const t = useT();
  const c = useColors();
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Txt variant="title" accessibilityRole="header">
          {title}
        </Txt>
        <Pressable
          style={styles.iconButton}
          onPress={() => router.push('/settings')}
          accessibilityRole="button"
          accessibilityLabel={t('nav.settings')}
        >
          <Ionicons name="options-outline" size={20} color={c.textMuted} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <SampleBanner />
        {children}
      </ScrollView>
      {fab && (
        <Pressable
          style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
          onPress={() => router.push('/transaction/new')}
          accessibilityRole="button"
          accessibilityLabel={t('action.addTransaction')}
          testID="fab"
        >
          <Ionicons name="add" size={30} color={c.primaryText} />
        </Pressable>
      )}
    </SafeAreaView>
  );
}

/** Modal form screen body: scrolling fields with a footer of actions. */
export function FormScreen({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const c = useColors();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.surface }} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={{ padding: space.lg, gap: space.lg }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      <View
        style={{
          flexDirection: 'row',
          gap: space.md,
          padding: space.lg,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: c.border,
        }}
      >
        {footer}
      </View>
    </SafeAreaView>
  );
}
