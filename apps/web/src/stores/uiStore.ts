import { create } from 'zustand';
import type { ViewMode } from '../types';

interface UIState {
  viewMode: ViewMode;
  sidebarCollapsed: boolean;
  waitingListOpen: boolean;
  activeTaskId: string | null;
  currentDate: Date;
  setViewMode: (mode: ViewMode) => void;
  toggleSidebar: () => void;
  toggleWaitingList: () => void;
  setActiveTaskId: (id: string | null) => void;
  setCurrentDate: (date: Date) => void;
}

export const useUIStore = create<UIState>((set) => ({
  viewMode: 'timeline',
  sidebarCollapsed: false,
  waitingListOpen: false,
  activeTaskId: null,
  currentDate: new Date(),
  setViewMode: (viewMode) => set({ viewMode }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  toggleWaitingList: () => set((s) => ({ waitingListOpen: !s.waitingListOpen })),
  setActiveTaskId: (activeTaskId) => set({ activeTaskId }),
  setCurrentDate: (currentDate) => set({ currentDate }),
}));
