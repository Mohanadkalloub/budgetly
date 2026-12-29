'use client';

import {
  expenseChange,
  formatPercent,
  summarizeMonth,
  type MonthKey,
  type Transaction,
} from '@budgetly/core';
import { useMoney, useSettings, useT } from '@/lib/store';
import styles from './features.module.css';

export function SummaryCards({ transactions, month }: { transactions: Transaction[]; month: MonthKey }) {
  const t = useT();
  const { locale } = useSettings();
  const money = useMoney();
  const s = summarizeMonth(transactions, month);
  const change = expenseChange(transactions, month);

  const insight =
    s.net < 0
      ? t('summary.overspent', { amount: money(-s.net) })
      : s.savingsRate !== null
        ? t('summary.savingsRate', { percent: formatPercent(s.savingsRate, locale) })
        : null;
  const changeText =
    change === null
      ? null
      : Math.abs(change) < 0.005
        ? t('summary.changeFlat')
        : t(change > 0 ? 'summary.changeUp' : 'summary.changeDown', {
            percent: formatPercent(Math.abs(change), locale),
          });

  return (
    <div className={styles.summary}>
      <div className={`${styles.summaryCard} ${styles.summaryHero}`}>
        <span className={styles.summaryLabel}>{t('summary.balance')}</span>
        <span className={`num ${styles.summaryHeroValue}`} data-testid="net">
          {money(s.net)}
        </span>
        {insight && <span className={styles.summaryNote}>{insight}</span>}
      </div>
      <div className={styles.summaryCard}>
        <span className={styles.summaryLabel}>
          <i className={styles.dot} style={{ background: 'var(--color-income)' }} />
          {t('summary.income')}
        </span>
        <span className={`num ${styles.summaryValue}`} data-testid="income">
          {money(s.income)}
        </span>
      </div>
      <div className={styles.summaryCard}>
        <span className={styles.summaryLabel}>
          <i className={styles.dot} style={{ background: 'var(--color-expense)' }} />
          {t('summary.expenses')}
        </span>
        <span className={`num ${styles.summaryValue}`} data-testid="expense">
          {money(s.expense)}
        </span>
        {changeText && <span className={styles.summaryNote}>{changeText}</span>}
      </div>
    </div>
  );
}
