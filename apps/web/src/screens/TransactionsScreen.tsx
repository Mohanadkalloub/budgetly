'use client';

import { categoriesOf, categoryLabel, filterTransactions, type TransactionKind } from '@budgetly/core';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/AppShell';
import { PlusIcon, SearchIcon } from '@/components/ui/icons';
import { Button, Card, EmptyState, Segmented, ui } from '@/components/ui/primitives';
import { MonthSwitcher } from '@/features/MonthSwitcher';
import { TransactionsByDay } from '@/features/TransactionList';
import { useTransactionEditor } from '@/lib/editor';
import { useMonth } from '@/lib/month';
import { useBudget, useSettings, useT } from '@/lib/store';
import styles from '@/features/features.module.css';

export function TransactionsScreen() {
  const t = useT();
  const { locale } = useSettings();
  const month = useMonth((s) => s.month);
  const transactions = useBudget((s) => s.transactions);
  const openNew = useTransactionEditor((s) => s.openNew);
  const [kind, setKind] = useState<TransactionKind | 'all'>('all');
  const [categoryId, setCategoryId] = useState('');
  const [query, setQuery] = useState('');

  const inMonth = useMemo(() => filterTransactions(transactions, { month }), [transactions, month]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return filterTransactions(inMonth, { kind, categoryId: categoryId || null }).filter(
      // Search notes and, in the user's language, category names.
      (tx) =>
        !q ||
        tx.note.toLowerCase().includes(q) ||
        categoryLabel(locale, tx.categoryId).toLowerCase().includes(q),
    );
  }, [inMonth, kind, categoryId, query, locale]);

  const categoryOptions =
    kind === 'all' ? [...categoriesOf('expense'), ...categoriesOf('income')] : categoriesOf(kind);

  return (
    <>
      <PageHeader
        title={t('tx.title')}
        actions={
          <>
            <MonthSwitcher />
            <Button variant="primary" onClick={openNew}>
              <PlusIcon size={18} />
              {t('action.add')}
            </Button>
          </>
        }
      />
      <Card>
        <div className={styles.filters}>
          <Segmented
            label={t('tx.filterCategory')}
            value={kind}
            onChange={(k) => {
              setKind(k);
              setCategoryId('');
            }}
            options={[
              { value: 'all', label: t('kind.all') },
              { value: 'expense', label: t('kind.expense') },
              { value: 'income', label: t('kind.income') },
            ]}
          />
          <select
            className={styles.select}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            aria-label={t('tx.filterCategory')}
          >
            <option value="">{t('tx.allCategories')}</option>
            {categoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryLabel(locale, c.id)}
              </option>
            ))}
          </select>
          <label className={styles.search}>
            <span className="visually-hidden">{t('tx.search')}</span>
            <SearchIcon size={18} />
            <input
              type="search"
              className={ui.input}
              placeholder={t('tx.search')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        {shown.length ? (
          <>
            <p className={styles.listMeta}>{t('tx.count', { count: shown.length })}</p>
            <TransactionsByDay transactions={shown} />
          </>
        ) : inMonth.length ? (
          <EmptyState title={t('empty.filtered')} />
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
    </>
  );
}
