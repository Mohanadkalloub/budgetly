'use client';

import { categoryLabel, formatPercent, monthlyTrend, summarizeMonth, totalsByCategory } from '@budgetly/core';
import { useMemo } from 'react';
import { PageHeader } from '@/components/AppShell';
import { TrendChart } from '@/components/charts/TrendChart';
import { Card } from '@/components/ui/primitives';
import { MonthSwitcher } from '@/features/MonthSwitcher';
import { SpendingBreakdown } from '@/features/SpendingBreakdown';
import { useMonth } from '@/lib/month';
import { useBudget, useMoney, useSettings, useT } from '@/lib/store';
import styles from '@/features/features.module.css';

export function ReportsScreen() {
  const t = useT();
  const { locale } = useSettings();
  const money = useMoney();
  const month = useMonth((s) => s.month);
  const transactions = useBudget((s) => s.transactions);

  const trend = useMemo(() => monthlyTrend(transactions, month, 6), [transactions, month]);
  const spending = useMemo(() => totalsByCategory(transactions, month), [transactions, month]);
  const income = useMemo(() => totalsByCategory(transactions, month, 'income'), [transactions, month]);
  const summary = summarizeMonth(transactions, month);

  const activeMonths = trend.filter((m) => m.expense > 0);
  const average = activeMonths.length
    ? activeMonths.reduce((a, m) => a + m.expense, 0) / activeMonths.length
    : 0;
  const top = spending[0];

  return (
    <>
      <PageHeader title={t('reports.title')} actions={<MonthSwitcher />} />
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.summaryLabel}>{t('reports.average')}</span>
          <span className={`num ${styles.statValue}`}>{money(Math.round(average / 100) * 100)}</span>
          <span className={styles.summaryNote}>{t('reports.trendHint')}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.summaryLabel}>{t('reports.topCategory')}</span>
          <span className={styles.statValue}>{top ? categoryLabel(locale, top.categoryId) : '—'}</span>
          {top && <span className={`num ${styles.summaryNote}`}>{money(top.amount)}</span>}
        </div>
        <div className={styles.stat}>
          <span className={styles.summaryLabel}>{t('reports.savingsRate')}</span>
          <span className={`num ${styles.statValue}`}>
            {summary.savingsRate === null ? '—' : formatPercent(summary.savingsRate, locale)}
          </span>
        </div>
      </div>
      <div className={styles.stack}>
        <Card
          title={t('reports.trend')}
          labelledBy="rep-trend"
          action={<span className={styles.summaryNote}>{t('reports.trendHint')}</span>}
        >
          <TrendChart data={trend} />
        </Card>
        <div className={styles.grid} style={{ marginTop: 0 }}>
          <Card title={t('reports.breakdown')} labelledBy="rep-breakdown">
            <SpendingBreakdown
              totals={spending}
              total={summary.expense}
              centerLabel={t('summary.expenses')}
              limit={8}
            />
          </Card>
          <Card title={t('reports.incomeSources')} labelledBy="rep-income">
            <SpendingBreakdown totals={income} total={summary.income} centerLabel={t('summary.income')} />
          </Card>
        </div>
      </div>
    </>
  );
}
