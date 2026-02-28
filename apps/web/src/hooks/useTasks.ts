import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import socket from '../lib/socket';
import type { Task } from '../types';

export function useTasks(projectId?: string) {
  return useQuery({
    queryKey: ['tasks', projectId],
    queryFn: async () => {
      const { data } = await api.get<Task[]>('/tasks', {
        params: projectId ? { projectId } : {},
      });
      return data;
    },
    enabled: !!projectId,
  });
}

export function useMyWork() {
  return useQuery({
    queryKey: ['tasks', 'my-work'],
    queryFn: async () => {
      const { data } = await api.get<Task[]>('/tasks/my-work');
      return data;
    },
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: async () => {
      const { data } = await api.get<Task>(`/tasks/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: Partial<Task>) => api.post('/tasks', dto).then((r) => r.data),
    onSuccess: (task) => {
      qc.invalidateQueries({ queryKey: ['tasks', task.projectId] });
      qc.invalidateQueries({ queryKey: ['tasks', 'my-work'] });
      // Emit socket event for real-time sync
      socket.emit('task:created', task);
    },
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<Task> & { id: string }) =>
      api.put(`/tasks/${id}`, data).then((r) => r.data),
    onSuccess: (task) => {
      qc.invalidateQueries({ queryKey: ['tasks', task.projectId] });
      qc.invalidateQueries({ queryKey: ['task', task.id] });
      // Emit socket event for real-time sync
      socket.emit('task:updated', task);
    },
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/tasks/${id}`),
    onSuccess: (_data, _variables, _context) => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      // Emit socket event for real-time sync (we don't have the full task, but the backend will handle it)
      socket.emit('task:deleted', { id: _variables });
    },
  });
}
