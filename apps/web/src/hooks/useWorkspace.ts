import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import api from '../lib/api';
import { useWorkspaceStore } from '../stores/workspaceStore';
import type { Workspace } from '../types';

export function useWorkspace() {
  const setWorkspace = useWorkspaceStore((s) => s.setWorkspace);
  const query = useQuery({
    queryKey: ['workspace'],
    queryFn: async () => {
      try {
        const { data } = await api.get<Workspace>('/workspaces/me');
        return data;
      } catch (error) {
        console.error('Failed to fetch workspace:', error);
        throw error;
      }
    },
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  useEffect(() => {
    if (query.data) {
      setWorkspace(query.data);
    }
  }, [query.data, setWorkspace]);

  if (query.error) {
    console.error('Workspace query error:', query.error);
  }

  return query;
}
