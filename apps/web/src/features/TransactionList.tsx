'use client';

import { categoryLabel, formatDay, groupByDay, type Transaction } from '@budgetly/core';
import { CategoryIcon, ui } from '@/components/ui/primitives';
import { useTransactionEditor } from '@/lib/editor';
import { useMoney, useSettings } from '@/lib/store';
import styles from './features.module.css';

export function TransactionRow({ transaction: tx }: { transaction: Transaction }) {
  const { locale } = useSettings();
  const money = useMoney();
  const openEdit = useTransactionEditor((s) => s.openEdit);
  const label = categoryLabel(locale, tx.categoryId);
  const amount = tx.kind === 'income' ? money(tx.amount, { signed: true }) : `−${money(tx.amount)}`;
  return (
    <li>
      <button type="button" className={styles.txRow} onClick={() => openEdit(tx)} data-testid="tx-row">
        <CategoryIcon categoryId={tx.categoryId} />
        <span className={styles.txText}>
          <span className={styles.txTitle}>{tx.note || label}</span>
          <span className={styles.txMeta}>{tx.note ? label : formatDay(tx.date, locale)}</span>
        </span>
        <span className={`num ${styles.txAmount} ${tx.kind === 'income' ? ui.income : ui.expense}`}>
          {amount}
        </span>
      </button>
    </li>
  );
}

/** Flat list, newest first (overview). */
export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <ul className={styles.txList}>
      {transactions.map((t) => (
        <TransactionRow key={t.id} transaction={t} />
      ))}
    </ul>
  );
}

/** Grouped by day with the day's net (transactions page). */
export function TransactionsByDay({ transactions }: { transactions: Transaction[] }) {
  const { locale } = useSettings();
  const money = useMoney();
  return (
    <div className={styles.dayGroups}>
      {groupByDay(transactions).map((day) => (
        <section key={day.date} aria-label={formatDay(day.date, locale)}>
          <header className={styles.dayHeader}>
            <span>{formatDay(day.date, locale)}</span>
            <span className={`num ${day.net >= 0 ? ui.income : ''}`}>{money(day.net, { signed: true })}</span>
          </header>
          <ul className={styles.txList}>
            {day.items.map((t) => (
              <TransactionRow key={t.id} transaction={t} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
