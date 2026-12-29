import Ionicons from '@expo/vector-icons/Ionicons';
import {
  categoryColor,
  categoryLabel,
  expenseChange,
  formatDay,
  formatMonth,
  formatPercent,
  formatShortDate,
  getCategory,
  goalProgress,
  summarizeMonth,
  todayIso,
  type BudgetProgress,
  type CategoryTotal,
  type MonthKey,
  type SavingsGoal,
  type Transaction,
} from '@budgetly/core';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { currentMonth, useMonth } from '@/lib/month';
import { useBudget, useIsRtl, useMoney, useSettings, useT } from '@/lib/store';
import { Badge, Button, CategoryIcon, Dot, EmptyState, ProgressBar, Txt } from '@/ui/primitives';
import { createStyles, radius, space, useColors, useThemeName } from '@/ui/theme';
import { Donut } from './charts/Donut';

const useStyles = createStyles((c) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
    fill: { flex: 1, minWidth: 0 },
    switcher: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      gap: space.xs,
      padding: 3,
      borderRadius: radius.md,
      backgroundColor: c.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
    },
    arrow: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
    hero: { backgroundColor: c.primary, borderRadius: radius.lg, padding: space.lg, gap: 4 },
    tile: {
      flex: 1,
      backgroundColor: c.surface,
      borderRadius: radius.lg,
      padding: space.lg,
      gap: 4,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
    },
    txRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 9 },
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space.md,
      padding: space.md,
      borderRadius: radius.md,
      backgroundColor: c.primarySoft,
    },
  }),
);

export function SampleBanner() {
  const t = useT();
  const styles = useStyles();
  const isSample = useBudget((s) => s.isSample);
  const clearData = useBudget((s) => s.clearData);
  if (!isSample) return null;
  return (
    <View style={styles.banner}>
      <Txt variant="caption" style={styles.fill}>
        {t('sample.banner')}
      </Txt>
      <Button small label={t('sample.clear')} onPress={clearData} />
    </View>
  );
}

export function MonthSwitcher() {
  const t = useT();
  const c = useColors();
  const rtl = useIsRtl();
  const styles = useStyles();
  const { locale } = useSettings();
  const { month, shift } = useMonth();
  const atCurrent = month >= currentMonth();
  // Chevrons point "back" toward the reading start: left in English, right in Arabic.
  const back = rtl ? 'chevron-forward' : 'chevron-back';
  const next = rtl ? 'chevron-back' : 'chevron-forward';
  return (
    <View style={styles.switcher}>
      <Pressable
        style={styles.arrow}
        onPress={() => shift(-1)}
        accessibilityRole="button"
        accessibilityLabel={t('action.previousMonth')}
      >
        <Ionicons name={back} size={18} color={c.textMuted} />
      </Pressable>
      <Txt
        variant="heading"
        align="center"
        style={{ minWidth: 130, fontSize: 14 }}
        accessibilityLiveRegion="polite"
      >
        {formatMonth(month, locale)}
      </Txt>
      <Pressable
        style={[styles.arrow, atCurrent && { opacity: 0.3 }]}
        onPress={() => shift(1)}
        disabled={atCurrent}
        accessibilityRole="button"
        accessibilityLabel={t('action.nextMonth')}
        accessibilityState={{ disabled: atCurrent }}
      >
        <Ionicons name={next} size={18} color={c.textMuted} />
      </Pressable>
    </View>
  );
}

export function SummaryCards({ transactions, month }: { transactions: Transaction[]; month: MonthKey }) {
  const t = useT();
  const c = useColors();
  const styles = useStyles();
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

  return (
    <View style={{ gap: space.md }}>
      <View style={styles.hero}>
        <Txt variant="caption" color={c.primaryText} style={{ opacity: 0.85, fontWeight: '700' }}>
          {t('summary.balance')}
        </Txt>
        <Txt variant="hero" color={c.primaryText} numeric testID="net">
          {money(s.net)}
        </Txt>
        {insight && (
          <Txt variant="caption" color={c.primaryText} style={{ opacity: 0.85 }}>
            {insight}
          </Txt>
        )}
      </View>
      <View style={styles.row}>
        <View style={styles.tile}>
          <View style={[styles.row, { gap: 6 }]}>
            <Dot color={c.income} />
            <Txt variant="caption" color={c.textMuted} style={{ fontWeight: '700' }}>
              {t('summary.income')}
            </Txt>
          </View>
          <Txt variant="heading" numeric style={{ fontSize: 19, fontWeight: '800' }}>
            {money(s.income)}
          </Txt>
        </View>
        <View style={styles.tile}>
          <View style={[styles.row, { gap: 6 }]}>
            <Dot color={c.expense} />
            <Txt variant="caption" color={c.textMuted} style={{ fontWeight: '700' }}>
              {t('summary.expenses')}
            </Txt>
          </View>
          <Txt variant="heading" numeric style={{ fontSize: 19, fontWeight: '800' }}>
            {money(s.expense)}
          </Txt>
          {change !== null && Math.abs(change) >= 0.005 && (
            <Txt variant="caption" color={c.textFaint} style={{ fontSize: 12 }}>
              {t(change > 0 ? 'summary.changeUp' : 'summary.changeDown', {
                percent: formatPercent(Math.abs(change), locale),
              })}
            </Txt>
          )}
        </View>
      </View>
    </View>
  );
}

/** Fits the donut's centre: long amounts ("US$ 12,345.60") get a smaller size instead of being cut. */
const centerSize = (text: string) => (text.length > 13 ? 14 : text.length > 10 ? 16 : 19);

export function SpendingBreakdown({
  totals,
  total,
  centerLabel,
  limit = 6,
}: {
  totals: CategoryTotal[];
  total: number;
  centerLabel: string;
  limit?: number;
}) {
  const t = useT();
  const c = useColors();
  const theme = useThemeName();
  const styles = useStyles();
  const { locale } = useSettings();
  const money = useMoney();
  if (!totals.length) return <EmptyState title={t('empty.spending')} />;
  const shown = totals.slice(0, limit);
  const restAmount = totals.slice(limit).reduce((a, x) => a + x.amount, 0);
  const rows = restAmount
    ? [...shown, { categoryId: '', amount: restAmount, share: restAmount / total }]
    : shown;

  return (
    <View style={{ alignItems: 'center', gap: space.lg }}>
      <Donut items={totals} label={`${centerLabel}: ${money(total)}`}>
        <Txt
          variant="heading"
          numeric
          align="center"
          style={{ fontSize: centerSize(money(total)), fontWeight: '800' }}
        >
          {money(total)}
        </Txt>
        <Txt variant="caption" color={c.textFaint} align="center" style={{ fontSize: 12 }}>
          {centerLabel}
        </Txt>
      </Donut>
      <View style={{ alignSelf: 'stretch', gap: 10 }}>
        {rows.map((r) => (
          <View key={r.categoryId || 'rest'} style={styles.row}>
            <Dot color={r.categoryId ? categoryColor(theme, getCategory(r.categoryId).color) : c.track} />
            <Txt style={styles.fill} numberOfLines={1}>
              {r.categoryId
                ? categoryLabel(locale, r.categoryId)
                : `${t('category.other_expense')} (+${totals.length - limit})`}
            </Txt>
            <Txt variant="caption" color={c.textFaint}>
              {formatPercent(r.share, locale)}
            </Txt>
            <Txt numeric style={{ minWidth: 84 }} align="end">
              {money(r.amount)}
            </Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

export function TransactionRow({ transaction: tx }: { transaction: Transaction }) {
  const c = useColors();
  const styles = useStyles();
  const { locale } = useSettings();
  const money = useMoney();
  const label = categoryLabel(locale, tx.categoryId);
  const amount = tx.kind === 'income' ? money(tx.amount, { signed: true }) : `−${money(tx.amount)}`;
  return (
    <Pressable
      style={({ pressed }) => [styles.txRow, pressed && { opacity: 0.6 }]}
      onPress={() => router.push({ pathname: '/transaction/[id]', params: { id: tx.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${tx.note || label}, ${label}, ${amount}`}
      testID="tx-row"
    >
      <CategoryIcon categoryId={tx.categoryId} />
      <View style={styles.fill}>
        <Txt style={{ fontWeight: '700' }} numberOfLines={1}>
          {tx.note || label}
        </Txt>
        <Txt variant="caption" color={c.textFaint} numberOfLines={1}>
          {tx.note ? label : formatDay(tx.date, locale)}
        </Txt>
      </View>
      <Txt numeric style={{ fontWeight: '800' }} color={tx.kind === 'income' ? c.income : c.text}>
        {amount}
      </Txt>
    </Pressable>
  );
}

export function BudgetRow({ progress: p, onPress }: { progress: BudgetProgress; onPress?: () => void }) {
  const t = useT();
  const c = useColors();
  const styles = useStyles();
  const { locale } = useSettings();
  const money = useMoney();
  const label = categoryLabel(locale, p.categoryId);
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        { alignItems: 'flex-start', paddingVertical: 8 },
        pressed && { opacity: 0.6 },
      ]}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${label}, ${t('budget.spentOf', { spent: money(p.spent), limit: money(p.limit) })}, ${t(`budget.status.${p.status}`)}`}
    >
      <CategoryIcon categoryId={p.categoryId} size={36} />
      <View style={[styles.fill, { gap: 8 }]}>
        <View style={styles.between}>
          <Txt style={{ fontWeight: '700', flexShrink: 1 }} numberOfLines={1}>
            {label}
          </Txt>
          <Txt variant="caption" color={c.textMuted} numeric>
            {t('budget.spentOf', { spent: money(p.spent), limit: money(p.limit) })}
          </Txt>
        </View>
        <ProgressBar ratio={p.ratio} status={p.status} label={label} />
        <View style={styles.between}>
          <Badge tone={p.status} label={t(`budget.status.${p.status}`)} />
          <Txt variant="caption" color={p.remaining < 0 ? c.expense : c.textFaint} numeric>
            {p.remaining >= 0
              ? t('budget.left', { amount: money(p.remaining) })
              : t('budget.over', { amount: money(-p.remaining) })}
          </Txt>
        </View>
      </View>
    </Pressable>
  );
}

const goalTone = { done: 'ok', on_track: 'ok', behind: 'warning', overdue: 'over', open: undefined } as const;

export function GoalSummary({ goal, detailed }: { goal: SavingsGoal; detailed?: boolean }) {
  const t = useT();
  const c = useColors();
  const styles = useStyles();
  const { locale } = useSettings();
  const money = useMoney();
  const p = goalProgress(goal, todayIso());
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.between}>
        <Txt variant="heading" style={{ flexShrink: 1 }} numberOfLines={1}>
          {goal.name}
        </Txt>
        <Badge tone={goalTone[p.status]} label={t(`goal.status.${p.status}`)} />
      </View>
      <View style={[styles.row, { gap: 6, alignItems: 'baseline' }]}>
        <Txt numeric style={{ fontSize: 21, fontWeight: '800' }}>
          {money(p.saved)}
        </Txt>
        <Txt variant="caption" color={c.textFaint} numeric style={styles.fill}>
          {t('goal.of', { target: money(goal.target) })}
        </Txt>
        <Txt variant="caption" color={c.primary} style={{ fontWeight: '800' }}>
          {formatPercent(p.ratio, locale)}
        </Txt>
      </View>
      <ProgressBar ratio={p.ratio} label={`${goal.name}: ${formatPercent(p.ratio, locale)}`} />
      {detailed && p.perMonth !== null && p.status !== 'done' && goal.deadline && (
        <Txt variant="caption" color={c.textMuted}>
          {t('goal.perMonth', { amount: money(p.perMonth), date: formatShortDate(goal.deadline, locale) })}
        </Txt>
      )}
    </View>
  );
}
