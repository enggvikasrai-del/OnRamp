import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import type { Document } from '../types';

export function useDocs(projectId?: string) {
  return useQuery({
    queryKey: ['docs', projectId],
    queryFn: async () => {
      const { data } = await api.get<Document[]>(`/docs?projectId=${projectId}`);
      return data;
    },
    enabled: !!projectId,
  });
}

export function useDoc(id: string) {
  return useQuery({
    queryKey: ['doc', id],
    queryFn: async () => {
      const { data } = await api.get<Document>(`/docs/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateDoc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: { title: string; projectId: string }) =>
      api.post('/docs', dto).then((r) => r.data),
    onSuccess: (doc) => {
      qc.invalidateQueries({ queryKey: ['docs', doc.projectId] });
    },
  });
}

export function useUpdateDoc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<Document>) =>
      api.put(`/docs/${id}`, data).then((r) => r.data),
    onSuccess: (doc) => {
      qc.setQueryData(['doc', doc.id], doc);
      qc.invalidateQueries({ queryKey: ['docs', doc.projectId] });
    },
  });
}

export function useUpdateDocContent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, content }: { id: string; content: any }) =>
      api.put(`/docs/${id}/content`, { content }).then((r) => r.data),
    onSuccess: (doc) => {
      qc.setQueryData(['doc', doc.id], doc);
    },
  });
}

export function useDeleteDoc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/docs/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['docs'] }),
  });
}
