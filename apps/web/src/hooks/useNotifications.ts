import { useEffect } from 'react';
import socket from '../lib/socket';
import { useNotificationStore } from '../stores/notificationStore';
import { useAuthStore } from '../stores/authStore';

export function useNotifications() {
  const { addNotification } = useNotificationStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;

    // Listen for real-time notifications
    socket.on('notification:task-assigned', (data: any) => {
      addNotification({
        type: 'task-assigned',
        title: 'Task Assigned',
        message: `${data.taskTitle} was assigned to you`,
        relatedId: data.taskId,
      });
    });

    socket.on('notification:task-updated', (data: any) => {
      addNotification({
        type: 'task-updated',
        title: 'Task Updated',
        message: `${data.taskTitle} has been updated`,
        relatedId: data.taskId,
      });
    });

    socket.on('notification:event-created', (data: any) => {
      addNotification({
        type: 'event-created',
        title: 'Event Created',
        message: `${data.eventTitle} has been scheduled`,
        relatedId: data.eventId,
      });
    });

    socket.on('notification:event-updated', (data: any) => {
      addNotification({
        type: 'event-updated',
        title: 'Event Updated',
        message: `${data.eventTitle} has been updated`,
        relatedId: data.eventId,
      });
    });

    socket.on('notification:comment-added', (data: any) => {
      addNotification({
        type: 'comment-added',
        title: 'Comment Added',
        message: `${data.author} commented on ${data.taskTitle}`,
        relatedId: data.taskId,
      });
    });

    socket.on('notification:mention', (data: any) => {
      addNotification({
        type: 'mention',
        title: 'You Were Mentioned',
        message: `${data.author} mentioned you: ${data.message}`,
        relatedId: data.itemId,
      });
    });

    return () => {
      socket.off('notification:task-assigned');
      socket.off('notification:task-updated');
      socket.off('notification:event-created');
      socket.off('notification:event-updated');
      socket.off('notification:comment-added');
      socket.off('notification:mention');
    };
  }, [user, addNotification]);
}
