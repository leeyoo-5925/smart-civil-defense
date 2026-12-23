import { create } from 'zustand';

/** 全局应用状态：实时时钟 tick */
interface AppState {
  now: Date;
  tick: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  now: new Date(),
  tick: () => set({ now: new Date() }),
}));
