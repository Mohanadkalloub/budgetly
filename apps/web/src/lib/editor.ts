'use client';

import type { Transaction } from '@budgetly/core';
import { create } from 'zustand';

/** The add/edit transaction dialog lives once in the shell; any screen can open it. */
interface EditorState {
  open: boolean;
  editing: Transaction | null;
  openNew(): void;
  openEdit(t: Transaction): void;
  close(): void;
}

export const useTransactionEditor = create<EditorState>((set) => ({
  open: false,
  editing: null,
  openNew: () => set({ open: true, editing: null }),
  openEdit: (editing) => set({ open: true, editing }),
  close: () => set({ open: false, editing: null }),
}));
