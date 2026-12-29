import { categoryLabel, formatPercent, monthlyTrend, summarizeMonth, totalsByCategory } from '@budgetly/core';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { TrendChart } from '@/features/charts/TrendChart';
import { MonthSwitcher, SpendingBreakdown } from '@/features/shared';
import { useMonth } from '@/lib/month';
import { useBudget, useMoney, useSettings, useT } from '@/lib/store';
import { Card, Txt } from '@/ui/primitives';
import { Screen } from '@/ui/Screen';
import { radius, space, useColors } from '@/ui/theme';

export default function ReportsScreen() {
  const t = useT();
  const c = useColors();
  const money = useMoney();
  const { locale } = useSettings();
  const month = useMonth((s) => s.month);
  const transactions = useBudget((s) => s.transactions);
  const trend = useMemo(() => monthlyTrend(transactions, month, 6), [transactions, month]);
  const spending = useMemo(() => totalsByCategory(transactions, month), [transactions, month]);
  const income = useMemo(() => totalsByCategory(transactions, month, 'income'), [transactions, month]);
  const summary = summarizeMonth(transactions, month);
  const active = trend.filter((m) => m.expense > 0);
  const average = active.length ? active.reduce((a, m) => a + m.expense, 0) / active.length : 0;

  const stat = (label: string, value: string) => (
    <View
      style={{
        flex: 1,
        padding: space.md,
        borderRadius: radius.lg,
        backgroundColor: c.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        gap: 4,
      }}
    >
      <Txt
        variant="caption"
        color={c.textMuted}
        style={{ fontSize: 12, fontWeight: '700' }}
        numberOfLines={2}
      >
        {label}
      </Txt>
      <Txt numeric style={{ fontSize: 17, fontWeight: '800' }} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Txt>
    </View>
  );

  return (
    <Screen title={t('reports.title')}>
      <MonthSwitcher />
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        {stat(t('reports.average'), money(Math.round(average / 100) * 100))}
        {stat(t('reports.topCategory'), spending[0] ? categoryLabel(locale, spending[0].categoryId) : '—')}
        {stat(
          t('reports.savingsRate'),
          summary.savingsRate === null ? '—' : formatPercent(summary.savingsRate, locale),
        )}
      </View>
      <Card title={t('reports.trend')}>
        <TrendChart data={trend} />
      </Card>
      <Card title={t('reports.breakdown')}>
        <SpendingBreakdown
          totals={spending}
          total={summary.expense}
          centerLabel={t('summary.expenses')}
          limit={8}
        />
      </Card>
      <Card title={t('reports.incomeSources')}>
        <SpendingBreakdown totals={income} total={summary.income} centerLabel={t('summary.income')} />
      </Card>
    </Screen>
  );
}
