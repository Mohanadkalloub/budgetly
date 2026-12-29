import { seedOnFirstRun, todayIso, useHydrated } from '@budgetly/core';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { budgetStore, useIsRtl, useT } from '@/lib/store';
import { useColors, useThemeName } from '@/ui/theme';

export default function RootLayout() {
  const hydrated = useHydrated(budgetStore);
  const themeName = useThemeName();
  const colors = useColors();
  const rtl = useIsRtl();
  const t = useT();

  useEffect(() => {
    if (hydrated) seedOnFirstRun(budgetStore, todayIso());
  }, [hydrated]);

  const navigationTheme = useMemo(() => {
    const base = themeName === 'light' ? DefaultTheme : DarkTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.bg,
        card: colors.surface,
        border: colors.border,
        text: colors.text,
        primary: colors.primary,
      },
    };
  }, [themeName, colors]);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    // The app can switch language without a restart, so layout direction is applied here from the
    // setting (Yoga mirrors rows and start/end) instead of I18nManager.forceRTL, which needs a reload.
    <View style={{ flex: 1, direction: rtl ? 'rtl' : 'ltr' }}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style={themeName === 'light' ? 'dark' : 'light'} />
        <Stack
          screenOptions={{
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.bg },
            headerTitleAlign: 'center',
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="settings"
            options={{ title: t('settings.title'), headerBackTitle: t('action.close') }}
          />
          <Stack.Screen name="transaction/new" options={{ presentation: 'modal', title: t('tx.new') }} />
          <Stack.Screen
            name="transaction/[id]"
            options={{ presentation: 'modal', title: t('tx.editTitle') }}
          />
          <Stack.Screen
            name="budget/[category]"
            options={{ presentation: 'modal', title: t('budget.set') }}
          />
          <Stack.Screen name="goal/new" options={{ presentation: 'modal', title: t('goal.new') }} />
          <Stack.Screen name="goal/[id]" options={{ presentation: 'modal', title: t('goal.contribute') }} />
        </Stack>
      </ThemeProvider>
    </View>
  );
}
