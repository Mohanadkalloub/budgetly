import { isCategoryId } from './categories';
import { isIsoDate } from './dates';
import type { MessageKey } from './i18n';
import { parseAmount } from './money';
import type { IsoDate, TransactionInput, TransactionKind } from './types';

export const NOTE_MAX = 120;
export const GOAL_NAME_MAX = 40;

/** Raw form values, exactly as typed. */
export interface TransactionDraft {
  kind: TransactionKind;
  amount: string;
  categoryId: string;
  date: string;
  note: string;
}

export type FieldErrors<K extends string> = Partial<Record<K, MessageKey>>;

export type Validated<T, K extends string> = { ok: true; value: T } | { ok: false; errors: FieldErrors<K> };

/** One validator for both apps' forms: errors are i18n keys, so each app renders them in its language. */
export function validateTransaction(
  draft: TransactionDraft,
): Validated<TransactionInput, 'amount' | 'categoryId' | 'date' | 'note'> {
  const errors: FieldErrors<'amount' | 'categoryId' | 'date' | 'note'> = {};
  const amount = parseAmount(draft.amount);
  if (amount === null) errors.amount = 'error.amount';
  if (!isCategoryId(draft.categoryId, draft.kind)) errors.categoryId = 'error.category';
  if (!isIsoDate(draft.date)) errors.date = 'error.date';
  const note = draft.note.trim();
  if (note.length > NOTE_MAX) errors.note = 'error.note';
  if (Object.keys(errors).length || amount === null) return { ok: false, errors };
  return {
    ok: true,
    value: { kind: draft.kind, amount, categoryId: draft.categoryId, date: draft.date, note },
  };
}

export interface GoalDraft {
  name: string;
  target: string;
  deadline: string;
}

export function validateGoal(
  draft: GoalDraft,
): Validated<{ name: string; target: number; deadline: IsoDate | null }, 'name' | 'target' | 'deadline'> {
  const errors: FieldErrors<'name' | 'target' | 'deadline'> = {};
  const name = draft.name.trim();
  if (!name || name.length > GOAL_NAME_MAX) errors.name = 'error.name';
  const target = parseAmount(draft.target);
  if (target === null) errors.target = 'error.amount';
  const deadline = draft.deadline.trim() || null;
  if (deadline !== null && !isIsoDate(deadline)) errors.deadline = 'error.date';
  if (Object.keys(errors).length || target === null) return { ok: false, errors };
  return { ok: true, value: { name, target, deadline } };
}

/** For "amount only" forms: budgets and goal contributions. */
export function validateAmount(text: string): Validated<number, 'amount'> {
  const amount = parseAmount(text);
  return amount === null ? { ok: false, errors: { amount: 'error.amount' } } : { ok: true, value: amount };
}
