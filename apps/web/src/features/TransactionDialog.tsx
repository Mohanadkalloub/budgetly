'use client';

import {
  categoriesOf,
  categoryLabel,
  centsToInput,
  todayIso,
  validateTransaction,
  type FieldErrors,
  type TransactionDraft,
  type TransactionKind,
} from '@budgetly/core';
import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button, CategoryIcon, Field, Segmented, ui } from '@/components/ui/primitives';
import { useTransactionEditor } from '@/lib/editor';
import { useBudget, useSettings, useT } from '@/lib/store';
import { useToast } from '@/lib/toast';
import styles from './features.module.css';

type Errors = FieldErrors<'amount' | 'categoryId' | 'date' | 'note'>;

export function TransactionDialog() {
  const { open, editing, close } = useTransactionEditor();
  // Remount the form for each open, so it starts from the right values without syncing state in effects.
  const key = open ? (editing?.id ?? 'new') : 'closed';
  return <TransactionForm key={key} open={open} onClose={close} />;
}

function TransactionForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { locale, currency } = useSettings();
  const editing = useTransactionEditor((s) => s.editing);
  const add = useBudget((s) => s.addTransaction);
  const update = useBudget((s) => s.updateTransaction);
  const remove = useBudget((s) => s.deleteTransaction);
  const toast = useToast((s) => s.show);

  const [draft, setDraft] = useState<TransactionDraft>(() =>
    editing
      ? { ...editing, amount: centsToInput(editing.amount) }
      : { kind: 'expense', amount: '', categoryId: 'food', date: todayIso(), note: '' },
  );
  const [errors, setErrors] = useState<Errors>({});
  const set = (patch: Partial<TransactionDraft>) => setDraft((d) => ({ ...d, ...patch }));

  const setKind = (kind: TransactionKind) =>
    set({ kind, categoryId: kind === draft.kind ? draft.categoryId : categoriesOf(kind)[0]!.id });

  const submit = () => {
    const result = validateTransaction(draft);
    if (!result.ok) return setErrors(result.errors);
    if (editing) update(editing.id, result.value);
    else add(result.value);
    toast(t('tx.saved'));
    onClose();
  };

  const err = (k: keyof Errors) => (errors[k] ? t(errors[k]!) : undefined);

  return (
    <Dialog
      open={open}
      title={t(editing ? 'tx.editTitle' : 'tx.new')}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          {editing && (
            <Button
              variant="danger"
              onClick={() => {
                if (!window.confirm(t('tx.deleteConfirm'))) return;
                remove(editing.id);
                toast(t('tx.deleted'));
                onClose();
              }}
            >
              {t('action.delete')}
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
      <Segmented
        full
        label={t('tx.category')}
        value={draft.kind}
        onChange={setKind}
        options={[
          { value: 'expense', label: t('kind.expense') },
          { value: 'income', label: t('kind.income') },
        ]}
      />
      <Field label={`${t('tx.amount')} (${currency})`} htmlFor="tx-amount" error={err('amount')}>
        <input
          id="tx-amount"
          className={`${ui.input} ${ui.amountInput}`}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          autoFocus
          dir="ltr"
          value={draft.amount}
          onChange={(e) => set({ amount: e.target.value })}
          aria-invalid={!!errors.amount}
          aria-describedby={errors.amount ? 'tx-amount-error' : undefined}
        />
      </Field>
      <fieldset className={styles.categoryPicker}>
        <legend className={ui.label}>{t('tx.category')}</legend>
        <div className={styles.categoryGrid}>
          {categoriesOf(draft.kind).map((c) => (
            <label key={c.id} className={styles.categoryOption}>
              <input
                type="radio"
                name="category"
                value={c.id}
                checked={draft.categoryId === c.id}
                onChange={() => set({ categoryId: c.id })}
              />
              <CategoryIcon categoryId={c.id} size={34} />
              <span>{categoryLabel(locale, c.id)}</span>
            </label>
          ))}
        </div>
        {errors.categoryId && <span className={ui.error}>{err('categoryId')}</span>}
      </fieldset>
      <div className={styles.twoCols}>
        <Field label={t('tx.date')} htmlFor="tx-date" error={err('date')}>
          <input
            id="tx-date"
            type="date"
            className={ui.input}
            value={draft.date}
            max={todayIso()}
            onChange={(e) => set({ date: e.target.value })}
            aria-invalid={!!errors.date}
          />
        </Field>
        <Field label={t('tx.note')} htmlFor="tx-note" error={err('note')}>
          <input
            id="tx-note"
            className={ui.input}
            placeholder={t('tx.notePlaceholder')}
            value={draft.note}
            maxLength={140}
            onChange={(e) => set({ note: e.target.value })}
            aria-invalid={!!errors.note}
          />
        </Field>
      </div>
    </Dialog>
  );
}
