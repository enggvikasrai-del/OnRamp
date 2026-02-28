import { useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import socket from '../lib/socket';
import type { Task, Event } from '../types';

interface TaskUpdate {
  taskId: string;
  changes: Partial<Task>;
  projectId: string;
  workspaceId: string;
}

interface EventUpdate {
  eventId: string;
  changes: Partial<Event>;
  projectId?: string;
  workspaceId: string;
}

interface TaskDelete {
  taskId: string;
  projectId: string;
  workspaceId: string;
}

export function useRealtimeTasks(projectId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    // Task update listener
    const handleTaskUpdate = (data: TaskUpdate) => {
      if (projectId && data.projectId !== projectId) return;

      // Update the task in cache
      queryClient.setQueryData(['tasks', projectId], (oldData: Task[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.map(task =>
          task.id === data.taskId ? { ...task, ...data.changes } : task
        );
      });

      // Also update myWork cache
      queryClient.setQueryData(['myWork'], (oldData: Task[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.map(task =>
          task.id === data.taskId ? { ...task, ...data.changes } : task
        );
      });
    };

    // Task delete listener
    const handleTaskDelete = (data: TaskDelete) => {
      if (projectId && data.projectId !== projectId) return;

      queryClient.setQueryData(['tasks', projectId], (oldData: Task[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.filter(task => task.id !== data.taskId);
      });

      queryClient.setQueryData(['myWork'], (oldData: Task[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.filter(task => task.id !== data.taskId);
      });
    };

    // Task create listener
    const handleTaskCreate = (data: { task: Task; projectId: string; workspaceId: string }) => {
      if (projectId && data.projectId !== projectId) return;

      queryClient.setQueryData(['tasks', projectId], (oldData: Task[] | undefined) => {
        if (!oldData) return [data.task];
        return [...oldData, data.task];
      });

      // Only add to myWork if task is assigned to current user
      const currentUserId = sessionStorage.getItem('userId');
      if (data.task.responsibleId === currentUserId) {
        queryClient.setQueryData(['myWork'], (oldData: Task[] | undefined) => {
          if (!oldData) return [data.task];
          return [...oldData, data.task];
        });
      }
    };

    socket.on('task:update', handleTaskUpdate);
    socket.on('task:delete', handleTaskDelete);
    socket.on('task:create', handleTaskCreate);

    return () => {
      socket.off('task:update', handleTaskUpdate);
      socket.off('task:delete', handleTaskDelete);
      socket.off('task:create', handleTaskCreate);
    };
  }, [projectId, queryClient]);
}

export function useRealtimeEvents(weekStart?: string, weekEnd?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    // Event update listener
    const handleEventUpdate = (data: EventUpdate) => {
      queryClient.setQueryData(['events', weekStart, weekEnd], (oldData: Event[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.map(event =>
          event.id === data.eventId ? { ...event, ...data.changes } : event
        );
      });
    };

    // Event delete listener
    const handleEventDelete = (data: { eventId: string; workspaceId: string }) => {
      queryClient.setQueryData(['events', weekStart, weekEnd], (oldData: Event[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.filter(event => event.id !== data.eventId);
      });
    };

    // Event create listener
    const handleEventCreate = (data: { event: Event; workspaceId: string }) => {
      queryClient.setQueryData(['events', weekStart, weekEnd], (oldData: Event[] | undefined) => {
        if (!oldData) return [data.event];
        return [...oldData, data.event];
      });
    };

    socket.on('event:update', handleEventUpdate);
    socket.on('event:delete', handleEventDelete);
    socket.on('event:create', handleEventCreate);

    return () => {
      socket.off('event:update', handleEventUpdate);
      socket.off('event:delete', handleEventDelete);
      socket.off('event:create', handleEventCreate);
    };
  }, [weekStart, weekEnd, queryClient]);
}
