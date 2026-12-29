import Ionicons from '@expo/vector-icons/Ionicons';
import type { MessageKey } from '@budgetly/core';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
// Five tabs on a phone leave ~75pt per label, so "Transactions" is "History" in the tab bar.
import { useT } from '@/lib/store';
import { useColors } from '@/ui/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; title: MessageKey; icon: IconName; active: IconName }[] = [
  { name: 'index', title: 'nav.overview', icon: 'home-outline', active: 'home' },
  { name: 'transactions', title: 'nav.history', icon: 'list-outline', active: 'list' },
  { name: 'budgets', title: 'nav.budgets', icon: 'wallet-outline', active: 'wallet' },
  { name: 'goals', title: 'nav.goals', icon: 'flag-outline', active: 'flag' },
  { name: 'reports', title: 'nav.reports', icon: 'bar-chart-outline', active: 'bar-chart' },
];

export default function TabsLayout() {
  const t = useT();
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textFaint,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      {TABS.map(({ name, title, icon, active }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t(title),
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? active : icon} color={color as string} size={size - 2} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
