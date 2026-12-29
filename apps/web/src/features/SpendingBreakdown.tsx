'use client';

import {
  categoryColor,
  categoryLabel,
  formatPercent,
  getCategory,
  translate,
  type CategoryTotal,
} from '@budgetly/core';
import { Donut } from '@/components/charts/Donut';
import { EmptyState } from '@/components/ui/primitives';
import { useMoney, useSettings, useT } from '@/lib/store';
import { useThemeName } from '@/lib/theme';
import styles from './features.module.css';

/** Donut plus a legend that doubles as the accessible table of values. */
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
  const { locale } = useSettings();
  const money = useMoney();
  const theme = useThemeName();
  if (!totals.length) return <EmptyState title={t('empty.spending')} />;

  // Long tail folds into one row so the legend stays scannable.
  const shown = totals.slice(0, limit);
  const rest = totals.slice(limit);
  const restAmount = rest.reduce((a, c) => a + c.amount, 0);

  return (
    <div className={styles.breakdown}>
      <Donut items={totals} label={centerLabel}>
        <span className={styles.donutValue}>
          <span className="num">{money(total, { compact: total >= 100_000_00 })}</span>
        </span>
        <span className={styles.donutLabel}>{centerLabel}</span>
      </Donut>
      <ul className={styles.legendList}>
        {shown.map((c) => (
          <li key={c.categoryId} className={styles.legendItem}>
            <i style={{ background: categoryColor(theme, getCategory(c.categoryId).color) }} />
            <span className={styles.legendName}>{categoryLabel(locale, c.categoryId)}</span>
            <span className={styles.legendShare}>{formatPercent(c.share, locale)}</span>
            <span className="num">{money(c.amount)}</span>
          </li>
        ))}
        {restAmount > 0 && (
          <li className={styles.legendItem}>
            <i style={{ background: 'var(--color-track)' }} />
            <span className={styles.legendName}>
              {translate(locale, 'category.other_expense')} (+{rest.length})
            </span>
            <span className={styles.legendShare}>{formatPercent(restAmount / total, locale)}</span>
            <span className="num">{money(restAmount)}</span>
          </li>
        )}
      </ul>
    </div>
  );
}
