import { Bell, X, Check, CheckCheck, Trash2 } from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useNotificationStore } from '../../stores/notificationStore';
import { cn } from '../../lib/utils';
import type { Notification } from '../../stores/notificationStore';

dayjs.extend(relativeTime);

const TYPE_ICON_MAP: Record<Notification['type'], any> = {
  'task-assigned': Bell,
  'task-updated': Bell,
  'event-created': Bell,
  'event-updated': Bell,
  'comment-added': Bell,
  'mention': Bell,
};

const TYPE_COLOR_MAP: Record<Notification['type'], string> = {
  'task-assigned': 'bg-blue-50 hover:bg-blue-100',
  'task-updated': 'bg-purple-50 hover:bg-purple-100',
  'event-created': 'bg-green-50 hover:bg-green-100',
  'event-updated': 'bg-yellow-50 hover:bg-yellow-100',
  'comment-added': 'bg-pink-50 hover:bg-pink-100',
  'mention': 'bg-red-50 hover:bg-red-100',
};

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const {
    notifications,
    unreadCount,
    markNotificationAsRead,
    markAllAsRead,
    deleteNotification,
    clearNotifications,
  } = useNotificationStore();

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/20"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed top-14 right-4 w-96 max-h-96 bg-white rounded-2xl shadow-2xl z-50 border border-gray-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <div>
            <h2 className="font-semibold text-gray-900">Notifications</h2>
            {unreadCount > 0 && (
              <p className="text-xs text-gray-500">{unreadCount} unread</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-center">
              <div>
                <Bell size={32} className="text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">No notifications yet</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notif) => (
                <NotificationItem
                  key={notif.id}
                  notification={notif}
                  onRead={() => markNotificationAsRead(notif.id)}
                  onDelete={() => deleteNotification(notif.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t border-gray-200 px-4 py-3 flex gap-2">
            <button
              onClick={markAllAsRead}
              className="flex-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors flex items-center justify-center gap-1.5"
            >
              <CheckCheck size={14} />
              Mark all as read
            </button>
            <button
              onClick={clearNotifications}
              className="flex-1 px-3 py-2 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 transition-colors flex items-center justify-center gap-1.5"
            >
              <Trash2 size={14} />
              Clear all
            </button>
          </div>
        )}
      </div>
    </>
  );
}

interface NotificationItemProps {
  notification: Notification;
  onRead: () => void;
  onDelete: () => void;
}

function NotificationItem({ notification, onRead, onDelete }: NotificationItemProps) {
  const Icon = TYPE_ICON_MAP[notification.type];

  return (
    <div
      className={cn(
        'px-4 py-3 transition-colors cursor-pointer',
        TYPE_COLOR_MAP[notification.type],
        !notification.read && 'border-l-2 border-blue-500'
      )}
      onClick={onRead}
    >
      <div className="flex items-start gap-3">
        <Icon size={16} className="text-gray-600 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">{notification.title}</p>
          <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{notification.message}</p>
          <p className="text-xs text-gray-400 mt-1">{dayjs(notification.createdAt).fromNow()}</p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="text-gray-400 hover:text-gray-600 transition-colors shrink-0"
        >
          <X size={14} />
        </button>
        {!notification.read && (
          <div
            className="w-2 h-2 rounded-full bg-blue-500 shrink-0"
            onClick={(e) => e.stopPropagation()}
          />
        )}
      </div>
    </div>
  );
}
