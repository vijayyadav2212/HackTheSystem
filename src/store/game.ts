'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
export type Run = { id: number; won: boolean; seconds: number; accuracy: number; hints: number; xp: number; date: string };
type State = { name: string; xp: number; history: Run[]; daily: string; setName: (n: string) => void; record: (r: Run, daily: boolean) => number; reset: () => void };
const empty = { name: 'operator', xp: 0, history: [] as Run[], daily: '' };
export const today = (offset = 0) => new Date(Date.now() - offset * 864e5).toLocaleDateString('en-CA');
export const useGame = create<State>()(persist((set, get) => ({ ...empty,
  setName: name => set({ name }),
  record: (r, isDaily) => {
    const { history, xp, daily } = get();
    const best = Math.max(0, ...history.filter(h => h.id === r.id).map(h => h.xp));
    const bonus = isDaily && r.won && daily !== r.date ? 50 : 0;
    const gain = Math.max(0, r.xp - best) + bonus;
    set({ history: [r, ...history].slice(0, 100), xp: xp + gain, daily: bonus ? r.date : daily });
    return gain;
  },
  reset: () => set(empty),
}), { name: 'hts-save' }));
export const completed = (h: Run[]) => new Set(h.filter(r => r.won).map(r => r.id));
export function streak(h: Run[]) {
  const days = new Set(h.filter(r => r.won).map(r => r.date));
  let i = days.has(today()) ? 0 : 1, n = 0;
  while (days.has(today(i++))) n++;
  return n;
}
