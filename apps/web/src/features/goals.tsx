'use client';

import {
  formatPercent,
  formatShortDate,
  goalProgress,
  todayIso,
  validateAmount,
  validateGoal,
  type FieldErrors,
  type GoalDraft,
  type SavingsGoal,
} from '@budgetly/core';
import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { TrashIcon } from '@/components/ui/icons';
import { Badge, Button, Field, ProgressBar, ui } from '@/components/ui/primitives';
import { useBudget, useMoney, useSettings, useT } from '@/lib/store';
import { useToast } from '@/lib/toast';
import styles from './features.module.css';

const toneOf = { done: 'ok', on_track: 'ok', behind: 'warning', overdue: 'over', open: undefined } as const;

export function GoalCard({
  goal,
  compact,
  onContribute,
}: {
  goal: SavingsGoal;
  compact?: boolean;
  onContribute?: () => void;
}) {
  const t = useT();
  const { locale } = useSettings();
  const money = useMoney();
  const deleteGoal = useBudget((s) => s.deleteGoal);
  const p = goalProgress(goal, todayIso());

  return (
    <article className={compact ? styles.goalCompact : styles.goalCard} aria-label={goal.name}>
      <div className={styles.goalTop}>
        <h3 className={styles.goalName}>{goal.name}</h3>
        <Badge tone={toneOf[p.status]}>{t(`goal.status.${p.status}`)}</Badge>
      </div>
      <div className={styles.goalAmounts}>
        <span className={`num ${styles.goalSaved}`}>{money(p.saved)}</span>
        <span className="num">{t('goal.of', { target: money(goal.target) })}</span>
        <span className={styles.goalPercent}>{formatPercent(p.ratio, locale)}</span>
      </div>
      <ProgressBar ratio={p.ratio} label={`${goal.name}: ${formatPercent(p.ratio, locale)}`} />
      {!compact && p.perMonth !== null && p.status !== 'done' && goal.deadline && (
        <p className={styles.goalHint}>
          {t('goal.perMonth', { amount: money(p.perMonth), date: formatShortDate(goal.deadline, locale) })}
        </p>
      )}
      {!compact && (
        <div className={styles.goalActions}>
          {p.status !== 'done' && (
            <Button variant="primary" size="small" onClick={onContribute}>
              {t('goal.contribute')}
            </Button>
          )}
          <Button
            variant="ghost"
            size="small"
            icon
            aria-label={`${t('action.delete')}: ${goal.name}`}
            onClick={() => window.confirm(t('goal.deleteConfirm')) && deleteGoal(goal.id)}
          >
            <TrashIcon size={18} />
          </Button>
        </div>
      )}
    </article>
  );
}

export function NewGoalDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <NewGoalForm key={String(open)} open={open} onClose={onClose} />;
}

function NewGoalForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { currency } = useSettings();
  const addGoal = useBudget((s) => s.addGoal);
  const toast = useToast((s) => s.show);
  const [draft, setDraft] = useState<GoalDraft>({ name: '', target: '', deadline: '' });
  const [errors, setErrors] = useState<FieldErrors<'name' | 'target' | 'deadline'>>({});

  const save = () => {
    const r = validateGoal(draft);
    if (!r.ok) return setErrors(r.errors);
    addGoal(r.value);
    toast(t('goal.created'));
    onClose();
  };

  return (
    <Dialog
      open={open}
      title={t('goal.new')}
      onClose={onClose}
      onSubmit={save}
      footer={
        <>
          <span className="spacer" />
          <Button onClick={onClose}>{t('action.cancel')}</Button>
          <Button type="submit" variant="primary">
            {t('action.save')}
          </Button>
        </>
      }
    >
      <Field label={t('goal.name')} htmlFor="goal-name" error={errors.name && t(errors.name)}>
        <input
          id="goal-name"
          className={ui.input}
          placeholder={t('goal.namePlaceholder')}
          autoFocus
          maxLength={40}
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          aria-invalid={!!errors.name}
        />
      </Field>
      <Field
        label={`${t('goal.target')} (${currency})`}
        htmlFor="goal-target"
        error={errors.target && t(errors.target)}
      >
        <input
          id="goal-target"
          className={ui.input}
          inputMode="decimal"
          dir="ltr"
          value={draft.target}
          onChange={(e) => setDraft({ ...draft, target: e.target.value })}
          aria-invalid={!!errors.target}
        />
      </Field>
      <Field
        label={t('goal.deadline')}
        htmlFor="goal-deadline"
        error={errors.deadline && t(errors.deadline)}
        hint={t('goal.noDeadline')}
      >
        <input
          id="goal-deadline"
          type="date"
          className={ui.input}
          min={todayIso()}
          value={draft.deadline}
          onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
        />
      </Field>
    </Dialog>
  );
}

export function ContributeDialog({ goal, onClose }: { goal: SavingsGoal | null; onClose: () => void }) {
  return <ContributeForm key={goal?.id ?? 'closed'} goal={goal} onClose={onClose} />;
}

function ContributeForm({ goal, onClose }: { goal: SavingsGoal | null; onClose: () => void }) {
  const t = useT();
  const { currency } = useSettings();
  const contribute = useBudget((s) => s.contribute);
  const toast = useToast((s) => s.show);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();

  const save = () => {
    if (!goal) return;
    const r = validateAmount(value);
    if (!r.ok) return setError(t('error.amount'));
    contribute(goal.id, r.value, todayIso());
    toast(t('goal.contributed'));
    onClose();
  };

  return (
    <Dialog
      open={goal !== null}
      title={goal ? t('goal.contributeTitle', { name: goal.name }) : ''}
      onClose={onClose}
      onSubmit={save}
      footer={
        <>
          <span className="spacer" />
          <Button onClick={onClose}>{t('action.cancel')}</Button>
          <Button type="submit" variant="primary">
            {t('action.save')}
          </Button>
        </>
      }
    >
      <Field label={`${t('tx.amount')} (${currency})`} htmlFor="contribution" error={error}>
        <input
          id="contribution"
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
