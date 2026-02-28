import dayjs from 'dayjs';
import { useUIStore } from '../../stores/uiStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { cn, formatTime } from '../../lib/utils';
import EventBlock from '../events/EventBlock';
import type { Task, Event } from '../../types';

interface TimelineViewProps {
  tasks: Task[];
  events: Event[];
  onTaskClick: (id: string) => void;
}

const DAYS = 5;

export default function TimelineView({ tasks, events, onTaskClick }: TimelineViewProps) {
  const { currentDate } = useUIStore();
  const { workspace } = useWorkspaceStore();

  const weekStart = dayjs(currentDate).startOf('week').add(1, 'day'); // Monday
  const days = Array.from({ length: DAYS }, (_, i) => weekStart.add(i, 'day'));

  const members = workspace?.users ?? [];

  const tasksForUserDay = (userId: string, day: dayjs.Dayjs) =>
    tasks.filter((t) => {
      if (t.responsibleId !== userId) return false;
      const d = t.scheduledDate || t.dueDate;
      return d && dayjs(d).isSame(day, 'day');
    });

  const totalHoursDay = (userId: string, day: dayjs.Dayjs) => {
    const t = tasksForUserDay(userId, day);
    return t.reduce((sum, task) => sum + (task.estimatedTime ?? 0), 0);
  };

  const eventsForDay = (day: dayjs.Dayjs) =>
    events.filter((e) => {
      const eStart = dayjs(e.startTime);
      return eStart.isSame(day, 'day');
    });

  return (
    <div className="flex-1 overflow-auto">
      <table className="min-w-full border-collapse bg-white shadow-elev-1 rounded-xl overflow-hidden">
        <thead className="sticky top-0 bg-white z-10">
          <tr className="border-b border-gray-200 bg-white">
            <th className="w-36 text-left px-4 py-3 text-xs font-medium text-gray-500 border-r border-gray-100">
              Team member
            </th>
            {days.map((day) => {
              const isToday = day.isSame(dayjs(), 'day');
              return (
                <th
                  key={day.format('YYYY-MM-DD')}
                  className={cn(
                    'text-center px-2 py-3 text-xs font-medium min-w-40',
                    isToday && 'bg-brand-50'
                  )}
                >
                  <div className={cn('font-semibold', isToday ? 'text-brand-500' : 'text-gray-700')}>
                    {day.format('D ddd')}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {/* Events row */}
          <tr className="border-b border-gray-100 bg-gray-50">
            <td className="px-3 py-2 border-r border-gray-100 text-xs font-semibold text-gray-600">
              Events
            </td>
            {days.map((day) => {
              const dayEvents = eventsForDay(day);
              const isToday = day.isSame(dayjs(), 'day');
              return (
                <td
                  key={`events-${day.format('YYYY-MM-DD')}`}
                  className={cn('px-1.5 py-1.5 align-top min-w-40 border-r border-gray-100 last:border-r-0', isToday && 'bg-brand-50/30')}
                >
                  <div className="space-y-0.5">
                    {dayEvents.map((event) => (
                      <EventBlock key={event.id} event={event} />
                    ))}
                  </div>
                </td>
              );
            })}
          </tr>

          {/* Members rows */}
          {members.map((member) => (
            <tr key={member.id} className="border-b border-gray-100">
              {/* Member cell */}
              <td className="px-3 py-2 border-r border-gray-100 align-top">
                <div className="flex items-center gap-2 sticky">
                  <div className="w-7 h-7 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-medium shrink-0">
                    {member.name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-700 truncate max-w-20">{member.name}</p>
                  </div>
                </div>
              </td>

              {/* Day cells */}
              {days.map((day) => {
                const dayTasks = tasksForUserDay(member.id, day);
                const totalMins = totalHoursDay(member.id, day);
                const isToday = day.isSame(dayjs(), 'day');

                return (
                  <td
                    key={day.format('YYYY-MM-DD')}
                    className={cn('px-1.5 py-1.5 align-top min-w-40 border-r border-gray-100 last:border-r-0', isToday && 'bg-brand-50/30')}
                  >
                    {totalMins > 0 && (
                      <p className="text-xs text-gray-400 mb-1 pl-1">
                        {formatTime(totalMins)}
                      </p>
                    )}
                    <div className="space-y-1">
                      {dayTasks.map((task) => (
                        <button
                          key={task.id}
                          onClick={() => onTaskClick(task.id)}
                          className="w-full text-left px-2 py-1.5 rounded-md text-xs font-medium text-white transition-all duration-150 hover:opacity-90 hover:shadow-elev-2"
                          style={{ background: task.project?.color ?? '#1A6CF8' }}
                        >
                          <p className="truncate">{task.title}</p>
                          {task.estimatedTime && (
                            <p className="opacity-80">{formatTime(task.estimatedTime)}</p>
                          )}
                        </button>
                      ))}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
