'use client';

import { formatMonth } from '@budgetly/core';
import { ChevronEndIcon, ChevronStartIcon } from '@/components/ui/icons';
import { ui } from '@/components/ui/primitives';
import { currentMonth, useMonth } from '@/lib/month';
import { useSettings, useT } from '@/lib/store';
import styles from './features.module.css';

export function MonthSwitcher() {
  const t = useT();
  const { locale } = useSettings();
  const { month, shift } = useMonth();
  const atCurrent = month >= currentMonth();
  return (
    <div className={styles.monthSwitcher}>
      <button
        type="button"
        className={styles.monthArrow}
        onClick={() => shift(-1)}
        aria-label={t('action.previousMonth')}
      >
        <ChevronStartIcon className={ui.flip} />
      </button>
      <span className={styles.monthLabel} aria-live="polite">
        {formatMonth(month, locale)}
      </span>
      <button
        type="button"
        className={styles.monthArrow}
        onClick={() => shift(1)}
        disabled={atCurrent}
        aria-label={t('action.nextMonth')}
      >
        <ChevronEndIcon className={ui.flip} />
      </button>
    </div>
  );
}
