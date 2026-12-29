'use client';

import { create } from 'zustand';

interface ToastState {
  message: string | null;
  key: number;
  show(message: string): void;
  clear(): void;
}

/** One short confirmation at a time ("Transaction saved"). Announced to screen readers by `<Toast>`. */
export const useToast = create<ToastState>((set) => ({
  message: null,
  key: 0,
  show: (message) => set((s) => ({ message, key: s.key + 1 })),
  clear: () => set({ message: null }),
}));
