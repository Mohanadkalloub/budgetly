import {
  categoryLabel,
  filterTransactions,
  formatDay,
  groupByDay,
  type TransactionKind,
} from '@budgetly/core';
import { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { MonthSwitcher, TransactionRow } from '@/features/shared';
import { useMonth } from '@/lib/month';
import { useBudget, useIsRtl, useMoney, useSettings, useT } from '@/lib/store';
import { Card, EmptyState, Segmented, Txt } from '@/ui/primitives';
import { Screen } from '@/ui/Screen';
import { radius, space, useColors } from '@/ui/theme';

export default function TransactionsScreen() {
  const t = useT();
  const c = useColors();
  const rtl = useIsRtl();
  const { locale } = useSettings();
  const money = useMoney();
  const month = useMonth((s) => s.month);
  const transactions = useBudget((s) => s.transactions);
  const [kind, setKind] = useState<TransactionKind | 'all'>('all');
  const [query, setQuery] = useState('');

  const inMonth = useMemo(() => filterTransactions(transactions, { month }), [transactions, month]);
  const days = useMemo(() => {
    const q = query.trim().toLowerCase();
    const shown = filterTransactions(inMonth, { kind }).filter(
      (tx) =>
        !q ||
        tx.note.toLowerCase().includes(q) ||
        categoryLabel(locale, tx.categoryId).toLowerCase().includes(q),
    );
    return groupByDay(shown);
  }, [inMonth, kind, query, locale]);

  return (
    <Screen title={t('tx.title')}>
      <MonthSwitcher />
      <Segmented
        label={t('tx.filterCategory')}
        value={kind}
        onChange={setKind}
        options={[
          { value: 'all', label: t('kind.all') },
          { value: 'expense', label: t('kind.expense') },
          { value: 'income', label: t('kind.income') },
        ]}
      />
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={t('tx.search')}
        placeholderTextColor={c.textFaint}
        accessibilityLabel={t('tx.search')}
        style={{
          minHeight: 44,
          paddingHorizontal: space.md,
          borderRadius: radius.md,
          backgroundColor: c.surface,
          borderWidth: 1,
          borderColor: c.border,
          color: c.text,
          textAlign: rtl ? 'right' : 'left',
        }}
      />
      <Card>
        {days.length ? (
          days.map((day) => (
            <View key={day.date} style={{ marginBottom: space.sm }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingBottom: 6,
                  borderBottomWidth: 1,
                  borderBottomColor: c.border,
                }}
              >
                <Txt variant="caption" color={c.textMuted} style={{ fontWeight: '700' }}>
                  {formatDay(day.date, locale)}
                </Txt>
                <Txt
                  variant="caption"
                  color={day.net >= 0 ? c.income : c.textMuted}
                  numeric
                  style={{ fontWeight: '700' }}
                >
                  {money(day.net, { signed: true })}
                </Txt>
              </View>
              {day.items.map((tx) => (
                <TransactionRow key={tx.id} transaction={tx} />
              ))}
            </View>
          ))
        ) : (
          <EmptyState
            title={inMonth.length ? t('empty.filtered') : t('empty.transactions')}
            hint={inMonth.length ? undefined : t('empty.transactionsHint')}
          />
        )}
      </Card>
    </Screen>
  );
}
