import dayjs from 'dayjs';
import { useUIStore } from '../../stores/uiStore';
import { cn, formatTime } from '../../lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Task, Event } from '../../types';

interface PersonalCalendarProps {
  tasks: Task[];
  events: Event[];
  onTaskClick?: (id: string) => void;
}

const DAYS = 7;

export default function PersonalCalendar({ tasks, events, onTaskClick }: PersonalCalendarProps) {
  const { currentDate, setCurrentDate } = useUIStore();

  const weekStart = dayjs(currentDate).startOf('week'); // Sunday
  const days = Array.from({ length: DAYS }, (_, i) => weekStart.add(i, 'day'));

  const prevWeek = () => setCurrentDate(dayjs(currentDate).subtract(7, 'day').toDate());
  const nextWeek = () => setCurrentDate(dayjs(currentDate).add(7, 'day').toDate());
  const goToday = () => setCurrentDate(new Date());

  const tasksForDay = (day: dayjs.Dayjs) =>
    tasks.filter((t) => {
      const d = t.scheduledDate || t.dueDate;
      return d && dayjs(d).isSame(day, 'day');
    });

  const eventsForDay = (day: dayjs.Dayjs) =>
    events.filter((e) => dayjs(e.startTime).isSame(day, 'day'));

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <button onClick={prevWeek} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <ChevronLeft size={18} />
          </button>
          <button onClick={goToday} className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
            Today
          </button>
          <button onClick={nextWeek} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <ChevronRight size={18} />
          </button>
          <span className="text-sm font-semibold text-gray-700 ml-2">
            {weekStart.format('MMM D')} - {weekStart.add(6, 'day').format('MMM D, YYYY')}
          </span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-7 gap-px bg-gray-200">
          {/* Day headers */}
          {days.map((day) => {
            const isToday = day.isSame(dayjs(), 'day');
            const dayName = day.format('ddd').toUpperCase();
            const dayNum = day.format('D');

            return (
              <div
                key={day.format('YYYY-MM-DD')}
                className={cn(
                  'bg-white p-3 text-center border-b border-gray-200',
                  isToday && 'bg-blue-50'
                )}
              >
                <p className="text-xs font-medium text-gray-600">{dayName}</p>
                <p className={cn('text-lg font-semibold', isToday ? 'text-blue-600' : 'text-gray-900')}>
                  {dayNum}
                </p>
              </div>
            );
          })}

          {/* Day content */}
          {days.map((day) => {
            const dayTasks = tasksForDay(day);
            const dayEvents = eventsForDay(day);
            const isToday = day.isSame(dayjs(), 'day');

            return (
              <div
                key={`content-${day.format('YYYY-MM-DD')}`}
                className={cn(
                  'bg-white p-2 min-h-32 space-y-1 border-b border-gray-200 overflow-y-auto',
                  isToday && 'bg-blue-50/30'
                )}
              >
                {/* Events */}
                {dayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="px-2 py-1 rounded text-xs font-medium text-white cursor-pointer hover:opacity-90 truncate"
                    style={{ backgroundColor: event.type === 'Meeting & Interview' ? '#3B82F6' : '#8B5CF6' }}
                    title={event.title}
                  >
                    {dayjs(event.startTime).format('HH:mm')} {event.title}
                  </div>
                ))}

                {/* Tasks */}
                {dayTasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => onTaskClick?.(task.id)}
                    className="w-full text-left px-2 py-1 rounded-md text-xs font-medium text-white transition-all hover:opacity-90 truncate block"
                    style={{ backgroundColor: task.project?.color ?? '#1A6CF8' }}
                    title={task.title}
                  >
                    {task.title}
                    {task.estimatedTime && (
                      <span className="text-[10px] opacity-75 ml-1">({formatTime(task.estimatedTime)})</span>
                    )}
                  </button>
                ))}

                {dayTasks.length === 0 && dayEvents.length === 0 && (
                  <p className="text-xs text-gray-400 text-center mt-8">No tasks or events</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
