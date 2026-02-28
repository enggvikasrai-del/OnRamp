import { create } from 'zustand';
import type { Workspace, Team, Project } from '../types';

interface WorkspaceState {
  workspace: Workspace | null;
  activeProjectId: string | null;
  setWorkspace: (ws: Workspace) => void;
  setActiveProject: (id: string | null) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  workspace: null,
  activeProjectId: null,
  setWorkspace: (workspace) => set({ workspace }),
  setActiveProject: (activeProjectId) => set({ activeProjectId }),
}));
