import { formatDate } from '../../lib/utils';
import dayjs from 'dayjs';
import type { Event } from '../../types';

interface EventBlockProps {
  event: Event;
  onClick?: () => void;
}

const EVENT_TYPE_COLORS: Record<string, string> = {
  'Meeting & Interview': '#3B82F6',
  'Webinar': '#8B5CF6',
  'Other': '#6B7280',
};

export default function EventBlock({ event, onClick }: EventBlockProps) {
  const color = EVENT_TYPE_COLORS[event.type] || '#6B7280';
  const eventTime = dayjs(event.startTime).format('HH:mm');

  return (
    <div
      onClick={onClick}
      className={`w-full px-2 py-1 rounded-md text-white text-xs cursor-pointer hover:opacity-90 transition-opacity mt-1 ${!onClick ? 'cursor-default' : ''}`}
      style={{ backgroundColor: color }}
    >
      <p className="font-medium truncate">{event.title}</p>
      <p className="opacity-75 text-[10px]">{eventTime}</p>
    </div>
  );
}
