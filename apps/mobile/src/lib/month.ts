import { addMonths, monthOf, todayIso, type MonthKey } from '@budgetly/core';
import { create } from 'zustand';

/** The month the screens are looking at. UI state only, shared across tabs. */
export const useMonth = create<{ month: MonthKey; shift(delta: number): void }>((set) => ({
  month: monthOf(todayIso()),
  shift: (delta) => set((s) => ({ month: addMonths(s.month, delta) })),
}));

export const currentMonth = () => monthOf(todayIso());
