import { budgetProgress, budgetStatusOf, budgetTotals, categoriesOf, categoryLabel } from '@budgetly/core';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { BudgetRow, MonthSwitcher } from '@/features/shared';
import { useMonth } from '@/lib/month';
import { useBudget, useMoney, useSettings, useT } from '@/lib/store';
import { Card, CategoryIcon, EmptyState, ProgressBar, Txt } from '@/ui/primitives';
import { Screen } from '@/ui/Screen';
import { space, useColors } from '@/ui/theme';

export default function BudgetsScreen() {
  const t = useT();
  const c = useColors();
  const money = useMoney();
  const { locale } = useSettings();
  const month = useMonth((s) => s.month);
  const transactions = useBudget((s) => s.transactions);
  const budgets = useBudget((s) => s.budgets);
  const rows = useMemo(() => budgetProgress(budgets, transactions, month), [budgets, transactions, month]);
  const totals = budgetTotals(rows);
  const unbudgeted = categoriesOf('expense').filter((cat) => budgets[cat.id] === undefined);
  const edit = (category: string) => router.push({ pathname: '/budget/[category]', params: { category } });

  return (
    <Screen title={t('budget.title')}>
      <MonthSwitcher />
      {rows.length > 0 && (
        <Card>
          <Txt variant="caption" color={c.textMuted} style={{ fontWeight: '700' }}>
            {t('budget.total')}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <Txt numeric style={{ fontSize: 24, fontWeight: '800' }}>
              {money(totals.spent)}
            </Txt>
            <Txt variant="caption" color={c.textFaint} numeric>
              {t('goal.of', { target: money(totals.limit) })}
            </Txt>
          </View>
          <ProgressBar
            ratio={totals.ratio}
            status={budgetStatusOf(totals.spent, totals.limit)}
            label={t('budget.total')}
          />
          <Txt variant="caption" color={totals.remaining < 0 ? c.expense : c.textFaint} numeric>
            {totals.remaining >= 0
              ? t('budget.left', { amount: money(totals.remaining) })
              : t('budget.over', { amount: money(-totals.remaining) })}
          </Txt>
        </Card>
      )}
      <Card title={t('budget.title')}>
        <Txt variant="caption" color={c.textFaint}>
          {t('budget.subtitle')}
        </Txt>
        {rows.length ? (
          rows.map((p) => <BudgetRow key={p.categoryId} progress={p} onPress={() => edit(p.categoryId)} />)
        ) : (
          <EmptyState title={t('empty.budgets')} hint={t('empty.budgetsHint')} />
        )}
      </Card>
      {unbudgeted.length > 0 && (
        <Card title={t('budget.unbudgeted')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {unbudgeted.map((cat) => (
              <Pressable
                key={cat.id}
                onPress={() => edit(cat.id)}
                accessibilityRole="button"
                accessibilityLabel={`${t('budget.set')}: ${categoryLabel(locale, cat.id)}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  paddingVertical: 5,
                  paddingStart: 5,
                  paddingEnd: 12,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: c.border,
                }}
              >
                <CategoryIcon categoryId={cat.id} size={26} />
                <Txt variant="caption" color={c.textMuted} style={{ fontWeight: '700' }}>
                  {categoryLabel(locale, cat.id)}
                </Txt>
                <Ionicons name="add" size={16} color={c.textMuted} />
              </Pressable>
            ))}
          </View>
        </Card>
      )}
    </Screen>
  );
}
