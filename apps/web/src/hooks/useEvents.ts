import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import socket from '../lib/socket';
import type { Event } from '../types';

export function useEvents(from?: string, to?: string) {
  return useQuery({
    queryKey: ['events', from, to],
    queryFn: async () => {
      const { data } = await api.get<Event[]>('/events', { params: { from, to } });
      return data;
    },
  });
}

// Check if a time slot is available in Google Calendar
export function useCheckAvailability() {
  return useMutation({
    mutationFn: async ({ startTime, endTime }: { startTime: string; endTime: string }) => {
      const { data } = await api.get('/events/availability/check', {
        params: { startTime, endTime },
      });
      return data;
    },
  });
}

// Find available time slots in Google Calendar
export function useFindAvailableSlots() {
  return useMutation({
    mutationFn: async ({ date, duration }: { date: string; duration?: number }) => {
      const { data } = await api.get('/events/availability/slots', {
        params: { date, duration },
      });
      return data;
    },
  });
}

export function useCreateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: any) => api.post('/events', dto).then((r) => r.data),
    onSuccess: (event: Event) => {
      qc.invalidateQueries({ queryKey: ['events'] });
      // Emit socket event for real-time sync
      socket.emit('event:created', event);
    },
  });
}

export function useUpdateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: any) => api.put(`/events/${id}`, data).then((r) => r.data),
    onSuccess: (event: Event) => {
      qc.invalidateQueries({ queryKey: ['events'] });
      // Emit socket event for real-time sync
      socket.emit('event:updated', event);
    },
  });
}

export function useDeleteEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/events/${id}`),
    onSuccess: (_data, _variables, _context) => {
      qc.invalidateQueries({ queryKey: ['events'] });
      // Emit socket event for real-time sync
      socket.emit('event:deleted', { id: _variables });
    },
  });
}
