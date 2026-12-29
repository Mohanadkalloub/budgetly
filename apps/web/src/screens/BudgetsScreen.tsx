'use client';

import { budgetProgress, budgetTotals, categoriesOf, categoryLabel, formatPercent } from '@budgetly/core';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/AppShell';
import { PlusIcon } from '@/components/ui/icons';
import { Card, CategoryIcon, EmptyState, ProgressBar } from '@/components/ui/primitives';
import { BudgetDialog, BudgetRow } from '@/features/budgets';
import { MonthSwitcher } from '@/features/MonthSwitcher';
import { useMonth } from '@/lib/month';
import { useBudget, useMoney, useSettings, useT } from '@/lib/store';
import { budgetStatusOf } from '@budgetly/core';
import styles from '@/features/features.module.css';

export function BudgetsScreen() {
  const t = useT();
  const { locale } = useSettings();
  const money = useMoney();
  const month = useMonth((s) => s.month);
  const transactions = useBudget((s) => s.transactions);
  const budgets = useBudget((s) => s.budgets);
  const [editing, setEditing] = useState<string | null>(null);

  const rows = useMemo(() => budgetProgress(budgets, transactions, month), [budgets, transactions, month]);
  const totals = budgetTotals(rows);
  const unbudgeted = categoriesOf('expense').filter((c) => budgets[c.id] === undefined);

  return (
    <>
      <PageHeader title={t('budget.title')} actions={<MonthSwitcher />} />
      <div className={styles.stack}>
        {rows.length > 0 && (
          <Card>
            <div className={styles.totalBudget}>
              <span className={styles.summaryLabel}>{t('budget.total')}</span>
              <div className={styles.totalRow}>
                <span className={`num ${styles.totalValue}`}>{money(totals.spent)}</span>
                <span className="num">{t('goal.of', { target: money(totals.limit) })}</span>
              </div>
              <ProgressBar
                ratio={totals.ratio}
                status={budgetStatusOf(totals.spent, totals.limit)}
                label={`${t('budget.total')}: ${t('a11y.progress', { percent: formatPercent(totals.ratio, locale) })}`}
              />
              <span className={`num ${totals.remaining < 0 ? styles.overText : styles.summaryNote}`}>
                {totals.remaining >= 0
                  ? t('budget.left', { amount: money(totals.remaining) })
                  : t('budget.over', { amount: money(-totals.remaining) })}
              </span>
            </div>
          </Card>
        )}
        <Card title={t('budget.title')} labelledBy="budgets-list">
          <p className={styles.listMeta}>{t('budget.subtitle')}</p>
          {rows.length ? (
            <ul className={styles.budgetList}>
              {rows.map((p) => (
                <BudgetRow key={p.categoryId} progress={p} onEdit={() => setEditing(p.categoryId)} />
              ))}
            </ul>
          ) : (
            <EmptyState title={t('empty.budgets')} hint={t('empty.budgetsHint')} />
          )}
        </Card>
        {unbudgeted.length > 0 && (
          <Card title={t('budget.unbudgeted')} labelledBy="budgets-unset">
            <div className={styles.chips}>
              {unbudgeted.map((c) => (
                <button key={c.id} type="button" className={styles.chip} onClick={() => setEditing(c.id)}>
                  <CategoryIcon categoryId={c.id} size={26} />
                  {categoryLabel(locale, c.id)}
                  <PlusIcon size={16} />
                </button>
              ))}
            </div>
          </Card>
        )}
      </div>
      <BudgetDialog categoryId={editing} onClose={() => setEditing(null)} />
    </>
  );
}
