import { create } from 'zustand';

export interface ToastItem {
  id: number;
  text: string;
  type: 'info' | 'success' | 'warn' | 'error';
}

interface ToastState {
  toasts: ToastItem[];
  push: (text: string, type?: ToastItem['type']) => void;
  remove: (id: number) => void;
}

let seed = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (text, type = 'info') => {
    const id = ++seed;
    set((s) => ({ toasts: [...s.toasts, { id, text, type }] }));
    window.setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3200);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
