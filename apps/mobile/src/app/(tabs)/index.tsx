import { budgetProgress, goalProgress, todayIso, totalsByCategory } from '@budgetly/core';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import {
  BudgetRow,
  GoalSummary,
  MonthSwitcher,
  SpendingBreakdown,
  SummaryCards,
  TransactionRow,
} from '@/features/shared';
import { useMonth } from '@/lib/month';
import { useBudget, useT } from '@/lib/store';
import { Button, Card, EmptyState } from '@/ui/primitives';
import { Screen } from '@/ui/Screen';
import { space, useColors } from '@/ui/theme';

export default function OverviewScreen() {
  const t = useT();
  const c = useColors();
  const month = useMonth((s) => s.month);
  const transactions = useBudget((s) => s.transactions);
  const budgets = useBudget((s) => s.budgets);
  const goals = useBudget((s) => s.goals);

  const spending = useMemo(() => totalsByCategory(transactions, month), [transactions, month]);
  const recent = useMemo(
    () =>
      transactions
        .filter((tx) => tx.date.startsWith(month))
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        .slice(0, 5),
    [transactions, month],
  );
  const budgetRows = useMemo(
    () => budgetProgress(budgets, transactions, month).slice(0, 3),
    [budgets, transactions, month],
  );
  const activeGoals = useMemo(
    () => goals.filter((g) => goalProgress(g, todayIso()).status !== 'done').slice(0, 2),
    [goals],
  );
  const seeAll = (href: '/transactions' | '/budgets' | '/goals') => (
    <Button small variant="ghost" label={t('action.seeAll')} onPress={() => router.navigate(href)} />
  );

  return (
    <Screen title={t('nav.overview')}>
      <MonthSwitcher />
      <SummaryCards transactions={transactions} month={month} />
      <Card title={t('overview.spending')}>
        <SpendingBreakdown
          totals={spending}
          total={spending.reduce((a, x) => a + x.amount, 0)}
          centerLabel={t('summary.expenses')}
        />
      </Card>
      <Card title={t('overview.recent')} action={seeAll('/transactions')}>
        {recent.length ? (
          <View>
            {recent.map((tx) => (
              <TransactionRow key={tx.id} transaction={tx} />
            ))}
          </View>
        ) : (
          <EmptyState title={t('empty.transactions')} hint={t('empty.transactionsHint')} />
        )}
      </Card>
      <Card title={t('overview.budgets')} action={seeAll('/budgets')}>
        {budgetRows.length ? (
          budgetRows.map((p) => <BudgetRow key={p.categoryId} progress={p} />)
        ) : (
          <EmptyState title={t('empty.budgets')} hint={t('empty.budgetsHint')} />
        )}
      </Card>
      <Card title={t('overview.goals')} action={seeAll('/goals')}>
        {activeGoals.length ? (
          <View style={{ gap: space.lg }}>
            {activeGoals.map((g, i) => (
              <View
                key={g.id}
                style={i ? { borderTopWidth: 1, borderTopColor: c.border, paddingTop: space.lg } : undefined}
              >
                <GoalSummary goal={g} />
              </View>
            ))}
          </View>
        ) : (
          <EmptyState title={t('empty.goals')} hint={t('empty.goalsHint')} />
        )}
      </Card>
    </Screen>
  );
}
