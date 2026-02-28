import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  action?: { label: string; onClick: () => void };
  autoClose?: number; // ms, 0 = never
}

export interface Notification {
  id: string;
  type: 'task-assigned' | 'task-updated' | 'event-created' | 'event-updated' | 'comment-added' | 'mention';
  title: string;
  message: string;
  relatedId?: string; // task/event id
  read: boolean;
  createdAt: Date;
}

interface NotificationStore {
  toasts: Toast[];
  notifications: Notification[];
  unreadCount: number;

  // Toast methods
  addToast: (toast: Omit<Toast, 'id'>) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;

  // Notification methods
  addNotification: (notif: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  deleteNotification: (id: string) => void;
}

export const useNotificationStore = create<NotificationStore>()(
  immer((set) => ({
    toasts: [],
    notifications: [],
    unreadCount: 0,

    addToast: (toast) => {
      const id = Math.random().toString(36).substr(2, 9);
      const fullToast: Toast = { ...toast, id };

      set((state) => {
        state.toasts.push(fullToast);
      });

      // Auto-remove after delay
      if (toast.autoClose !== 0) {
        const delay = toast.autoClose ?? 4000;
        setTimeout(() => {
          set((state) => {
            state.toasts = state.toasts.filter((t: Toast) => t.id !== id);
          });
        }, delay);
      }

      return id;
    },

    removeToast: (id) => {
      set((state) => {
        state.toasts = state.toasts.filter((t: Toast) => t.id !== id);
      });
    },

    clearToasts: () => {
      set((state) => {
        state.toasts = [];
      });
    },

    addNotification: (notif) => {
      const id = Math.random().toString(36).substr(2, 9);

      set((state) => {
        state.notifications.unshift({
          ...notif,
          id,
          createdAt: new Date(),
          read: false,
        });
        state.unreadCount += 1;
      });
    },

    markNotificationAsRead: (id) => {
      set((state) => {
        const notif = state.notifications.find((n: Notification) => n.id === id);
        if (notif && !notif.read) {
          notif.read = true;
          state.unreadCount -= 1;
        }
      });
    },

    markAllAsRead: () => {
      set((state) => {
        state.notifications.forEach((n: Notification) => {
          if (!n.read) {
            n.read = true;
          }
        });
        state.unreadCount = 0;
      });
    },

    clearNotifications: () => {
      set((state) => {
        state.notifications = [];
        state.unreadCount = 0;
      });
    },

    deleteNotification: (id) => {
      set((state) => {
        const idx = state.notifications.findIndex((n: Notification) => n.id === id);
        if (idx !== -1) {
          const notif = state.notifications[idx];
          if (!notif.read) {
            state.unreadCount -= 1;
          }
          state.notifications.splice(idx, 1);
        }
      });
    },
  }))
);
