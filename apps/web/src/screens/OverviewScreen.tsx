'use client';

import { budgetProgress, goalProgress, todayIso, totalsByCategory } from '@budgetly/core';
import Link from 'next/link';
import { useMemo } from 'react';
import { PageHeader } from '@/components/AppShell';
import { Button, Card, EmptyState, ui } from '@/components/ui/primitives';
import { BudgetRow } from '@/features/budgets';
import { GoalCard } from '@/features/goals';
import { MonthSwitcher } from '@/features/MonthSwitcher';
import { SpendingBreakdown } from '@/features/SpendingBreakdown';
import { SummaryCards } from '@/features/SummaryCards';
import { RecentTransactions } from '@/features/TransactionList';
import { useTransactionEditor } from '@/lib/editor';
import { useMonth } from '@/lib/month';
import { useBudget, useT } from '@/lib/store';
import styles from '@/features/features.module.css';

export function OverviewScreen() {
  const t = useT();
  const month = useMonth((s) => s.month);
  const transactions = useBudget((s) => s.transactions);
  const budgets = useBudget((s) => s.budgets);
  const goals = useBudget((s) => s.goals);
  const openNew = useTransactionEditor((s) => s.openNew);

  const spending = useMemo(() => totalsByCategory(transactions, month), [transactions, month]);
  const totalSpent = spending.reduce((a, c) => a + c.amount, 0);
  const recent = useMemo(
    () =>
      transactions
        .filter((tx) => tx.date.startsWith(month))
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        .slice(0, 6),
    [transactions, month],
  );
  const budgetRows = useMemo(
    () => budgetProgress(budgets, transactions, month).slice(0, 4),
    [budgets, transactions, month],
  );
  const activeGoals = useMemo(() => {
    const today = todayIso();
    return goals.filter((g) => goalProgress(g, today).status !== 'done').slice(0, 3);
  }, [goals]);

  return (
    <>
      <PageHeader title={t('nav.overview')} actions={<MonthSwitcher />} />
      <SummaryCards transactions={transactions} month={month} />
      <div className={styles.grid}>
        <div className={styles.stack}>
          <Card title={t('overview.spending')} labelledBy="ov-spending">
            <SpendingBreakdown totals={spending} total={totalSpent} centerLabel={t('summary.expenses')} />
          </Card>
          <Card
            title={t('overview.recent')}
            labelledBy="ov-recent"
            action={
              <Link href="/transactions" className={ui.cardAction}>
                {t('action.seeAll')}
              </Link>
            }
          >
            {recent.length ? (
              <RecentTransactions transactions={recent} />
            ) : (
              <EmptyState
                title={t('empty.transactions')}
                hint={t('empty.transactionsHint')}
                action={
                  <Button variant="primary" onClick={openNew}>
                    {t('action.addTransaction')}
                  </Button>
                }
              />
            )}
          </Card>
        </div>
        <div className={styles.stack}>
          <Card
            title={t('overview.budgets')}
            labelledBy="ov-budgets"
            action={
              <Link href="/budgets" className={ui.cardAction}>
                {t('action.seeAll')}
              </Link>
            }
          >
            {budgetRows.length ? (
              <ul className={styles.budgetList}>
                {budgetRows.map((p) => (
                  <BudgetRow key={p.categoryId} progress={p} />
                ))}
              </ul>
            ) : (
              <EmptyState title={t('empty.budgets')} hint={t('empty.budgetsHint')} />
            )}
          </Card>
          <Card
            title={t('overview.goals')}
            labelledBy="ov-goals"
            action={
              <Link href="/goals" className={ui.cardAction}>
                {t('action.seeAll')}
              </Link>
            }
          >
            {activeGoals.length ? (
              activeGoals.map((g) => <GoalCard key={g.id} goal={g} compact />)
            ) : (
              <EmptyState title={t('empty.goals')} hint={t('empty.goalsHint')} />
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
