'use client';

import { addMonths, monthOf, todayIso, type MonthKey } from '@budgetly/core';
import { create } from 'zustand';

/** The month every screen is looking at. UI state only: not persisted, shared across pages. */
interface MonthState {
  month: MonthKey;
  shift(delta: number): void;
  set(month: MonthKey): void;
}

export const useMonth = create<MonthState>((set) => ({
  month: monthOf(todayIso()),
  shift: (delta) => set((s) => ({ month: addMonths(s.month, delta) })),
  set: (month) => set({ month }),
}));

export const currentMonth = () => monthOf(todayIso());
