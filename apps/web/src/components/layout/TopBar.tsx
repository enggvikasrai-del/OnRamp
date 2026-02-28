import { useState } from 'react';
import { Calendar, Table, LayoutGrid, ChevronLeft, ChevronRight, Bell, SlidersHorizontal, Users, ChevronDown, Settings } from 'lucide-react';
import dayjs from 'dayjs';
import { useUIStore } from '../../stores/uiStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useNotificationStore } from '../../stores/notificationStore';
import { useAuthStore } from '../../stores/authStore';
import NotificationPanel from '../notifications/NotificationPanel';
import SettingsModal from '../modals/SettingsModal';
import { cn } from '../../lib/utils';
import type { ViewMode } from '../../types';

interface TopBarProps {
  onAddTask: () => void;
  onAddEvent: () => void;
  title?: string;
}

const VIEWS: { mode: ViewMode; label: string; icon: any }[] = [
  { mode: 'timeline', label: 'Timeline', icon: Calendar },
  { mode: 'table', label: 'Table', icon: Table },
  { mode: 'kanban', label: 'Kanban', icon: LayoutGrid },
];

export default function TopBar({ onAddTask, onAddEvent, title }: TopBarProps) {
  const { viewMode, setViewMode, currentDate, setCurrentDate, toggleWaitingList } = useUIStore();
  const { workspace } = useWorkspaceStore();
  const { unreadCount } = useNotificationStore();
  const { user } = useAuthStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const prevWeek = () => setCurrentDate(dayjs(currentDate).subtract(7, 'day').toDate());
  const nextWeek = () => setCurrentDate(dayjs(currentDate).add(7, 'day').toDate());
  const goToday = () => setCurrentDate(new Date());

  const handleAddTask = () => {
    setShowMenu(false);
    onAddTask();
  };

  const handleAddEvent = () => {
    setShowMenu(false);
    onAddEvent();
  };

  return (
    <header className="h-14 border-b border-gray-200 bg-white/80 backdrop-blur-sm flex items-center gap-3 px-4 shrink-0 shadow-elev-1 transition-colors">
      {/* Add new dropdown */}
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="btn-primary flex items-center gap-1.5 shrink-0"
        >
          <span className="text-lg leading-none">+</span>
          <span>Add new</span>
          <ChevronDown size={14} className={cn('transition-transform', showMenu && 'rotate-180')} />
        </button>
        
        {showMenu && (
          <div className="absolute top-full left-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
            <button
              onClick={handleAddTask}
              className="w-full px-4 py-2.5 text-sm text-left text-gray-700 hover:bg-gray-50 border-b border-gray-100"
            >
              New Task
            </button>
            <button
              onClick={handleAddEvent}
              className="w-full px-4 py-2.5 text-sm text-left text-gray-700 hover:bg-gray-50"
            >
              New Event
            </button>
          </div>
        )}
      </div>

      {/* Date nav (timeline only) */}
      {viewMode === 'timeline' && (
        <div className="flex items-center gap-1">
          <button onClick={goToday} className="btn-ghost text-xs">Today</button>
          <button onClick={prevWeek} className="btn-ghost p-1.5"><ChevronLeft size={16} /></button>
          <button onClick={nextWeek} className="btn-ghost p-1.5"><ChevronRight size={16} /></button>
          <span className="text-sm text-gray-600 ml-1">
            {dayjs(currentDate).format('MMMM YYYY')}
          </span>
        </div>
      )}

      {title && <span className="text-sm font-semibold text-gray-700 ml-1">{title}</span>}

      <div className="flex-1" />

      {/* View toggles */}
      <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
        {VIEWS.map(({ mode, label, icon: Icon }) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors',
              viewMode === mode ? 'bg-white shadow-sm text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Member avatars */}
      <div className="flex -space-x-1.5">
        {workspace?.users.slice(0, 4).map((u) => (
          <div
            key={u.id}
            title={u.name}
            className="w-7 h-7 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center border-2 border-white font-medium"
          >
            {u.name[0].toUpperCase()}
          </div>
        ))}
      </div>

      {/* Waiting list toggle */}
      <button onClick={toggleWaitingList} className="btn-ghost flex items-center gap-1.5">
        <Users size={15} />
        <span className="text-sm">Backlog</span>
      </button>

      {/* Notifications */}
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="btn-ghost relative p-2"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        )}
      </button>

      {/* Settings */}
      <button
        onClick={() => setShowSettings(true)}
        className="btn-ghost p-2"
      >
        <Settings size={16} />
      </button>

      <NotificationPanel isOpen={showNotifications} onClose={() => setShowNotifications(false)} />
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} user={user ?? undefined} />
    </header>
  );
}
