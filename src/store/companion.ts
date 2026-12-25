import { create } from 'zustand';

export type CompanionMood = 'ready' | 'working' | 'success' | 'warning' | 'rejected';
type CompanionStatus = { mood: CompanionMood; message: string };
type CompanionState = CompanionStatus & { setStatus: (status: CompanionStatus) => void };

export const useCompanion = create<CompanionState>(set => ({
  mood: 'ready',
  message: 'Welcome, operator! Ready to start your first mission?',
  setStatus: status => set(status),
}));
