'use client';

import {
  categoryLabel,
  centsToInput,
  formatPercent,
  validateAmount,
  type BudgetProgress,
} from '@budgetly/core';
import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Badge, Button, CategoryIcon, Field, ProgressBar, ui } from '@/components/ui/primitives';
import { useBudget, useMoney, useSettings, useT } from '@/lib/store';
import { useToast } from '@/lib/toast';
import styles from './features.module.css';

export function BudgetRow({ progress: p, onEdit }: { progress: BudgetProgress; onEdit?: () => void }) {
  const t = useT();
  const { locale } = useSettings();
  const money = useMoney();
  const label = categoryLabel(locale, p.categoryId);
  const content = (
    <>
      <CategoryIcon categoryId={p.categoryId} size={36} />
      <span className={styles.budgetBody}>
        <span className={styles.budgetTop}>
          <span className={styles.budgetName}>{label}</span>
          <span className={`num ${styles.budgetAmounts}`}>
            {t('budget.spentOf', { spent: money(p.spent), limit: money(p.limit) })}
          </span>
        </span>
        <ProgressBar
          ratio={p.ratio}
          status={p.status}
          label={`${label}: ${t('a11y.progress', { percent: formatPercent(p.ratio, locale) })}`}
        />
        <span className={styles.budgetBottom}>
          <Badge tone={p.status}>{t(`budget.status.${p.status}`)}</Badge>
          <span className={`num ${p.remaining < 0 ? styles.overText : ''}`}>
            {p.remaining >= 0
              ? t('budget.left', { amount: money(p.remaining) })
              : t('budget.over', { amount: money(-p.remaining) })}
          </span>
        </span>
      </span>
    </>
  );
  return onEdit ? (
    <li>
      <button
        type="button"
        className={styles.budgetRow}
        onClick={onEdit}
        aria-label={`${t('action.edit')}: ${label}`}
      >
        {content}
      </button>
    </li>
  ) : (
    <li className={styles.budgetRow}>{content}</li>
  );
}

export function BudgetDialog({ categoryId, onClose }: { categoryId: string | null; onClose: () => void }) {
  const key = categoryId ?? 'closed';
  return <BudgetForm key={key} categoryId={categoryId} onClose={onClose} />;
}

function BudgetForm({ categoryId, onClose }: { categoryId: string | null; onClose: () => void }) {
  const t = useT();
  const { locale, currency } = useSettings();
  const current = useBudget((s) => (categoryId ? s.budgets[categoryId] : undefined));
  const setBudget = useBudget((s) => s.setBudget);
  const toast = useToast((s) => s.show);
  const [value, setValue] = useState(current ? centsToInput(current) : '');
  const [error, setError] = useState<string>();

  const save = () => {
    if (!categoryId) return;
    const r = validateAmount(value);
    if (!r.ok) return setError(t('error.amount'));
    setBudget(categoryId, r.value);
    toast(t('budget.saved'));
    onClose();
  };

  return (
    <Dialog
      open={categoryId !== null}
      title={categoryId ? `${t('budget.set')}: ${categoryLabel(locale, categoryId)}` : ''}
      onClose={onClose}
      onSubmit={save}
      footer={
        <>
          {current !== undefined && (
            <Button
              variant="danger"
              onClick={() => {
                setBudget(categoryId!, null);
                onClose();
              }}
            >
              {t('budget.remove')}
            </Button>
          )}
          <span className="spacer" />
          <Button onClick={onClose}>{t('action.cancel')}</Button>
          <Button type="submit" variant="primary">
            {t('action.save')}
          </Button>
        </>
      }
    >
      <Field label={`${t('budget.limit')} (${currency})`} htmlFor="budget-limit" error={error}>
        <input
          id="budget-limit"
          className={`${ui.input} ${ui.amountInput}`}
          inputMode="decimal"
          dir="ltr"
          placeholder="0"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={!!error}
        />
      </Field>
    </Dialog>
  );
}
