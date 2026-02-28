import { X, Calendar, Clock, Video, Trash2 } from 'lucide-react';
import { useDeleteEvent } from '../../hooks/useEvents';
import type { Event } from '../../types';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

interface EventDetailModalProps {
  event: Event;
  onClose: () => void;
}

export default function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  const deleteEvent = useDeleteEvent();

  const handleDelete = () => {
    if (confirm('Delete this event?')) {
      deleteEvent.mutate(event.id, {
        onSuccess: onClose
      });
    }
  };

  const start = dayjs(event.startTime);
  const end = dayjs(event.endTime);
  const eventDuration = end.diff(start);
  const durationHours = dayjs.duration(eventDuration).asHours();
  const durationStr = durationHours >= 1 
    ? `${Math.floor(durationHours)} hour${Math.floor(durationHours) > 1 ? 's' : ''} ${(durationHours % 1) * 60 > 0 ? `${Math.round((durationHours % 1) * 60)} min` : ''}`
    : `${Math.round(eventDuration / 60000)} minutes`;

  const EVENT_TYPE_COLORS: Record<string, string> = {
    'Meeting & Interview': '#3B82F6',
    'Webinar': '#8B5CF6',
    'Other': '#6B7280',
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border-l-4" style={{ borderLeftColor: EVENT_TYPE_COLORS[event.type] || '#6B7280' }}>
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-gray-900">{event.title}</h2>
            <span className="inline-block mt-2 text-xs px-2 py-1 rounded-full text-white" style={{ backgroundColor: EVENT_TYPE_COLORS[event.type] || '#6B7280' }}>
              {event.type}
            </span>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-4">
          {/* Date & Time */}
          <div className="flex items-start gap-3">
            <Calendar size={16} className="text-gray-400 mt-0.5 shrink-0" />
            <div className=" text-sm text-gray-700">
              <p className="font-medium">{start.format('MMMM D, YYYY')}</p>
              <p className="text-xs text-gray-500 mt-0.5">{start.format('HH:mm')} – {end.format('HH:mm')}</p>
            </div>
          </div>

          {/* Duration */}
          <div className="flex items-center gap-3">
            <Clock size={16} className="text-gray-400 shrink-0" />
            <span className="text-sm text-gray-700">{durationStr}</span>
          </div>

          {/* Meeting link */}
          {event.meetingLink && (
            <div className="flex items-center gap-3">
              <Video size={16} className="text-gray-400 shrink-0" />
              <a
                href={event.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="flex-1 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
              >
                <Video size={14} /> Join Google Meet
              </a>
            </div>
          )}

          {/* Description */}
          {event.description && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 leading-relaxed">{event.description}</p>
            </div>
          )}

          {/* Participants */}
          {event.participants.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Participants</p>
              <div className="flex flex-wrap gap-2">
                {event.participants.map(p => (
                  <div key={p.user.id} className="flex items-center gap-1.5 px-2 py-1 bg-gray-100 rounded-full">
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-medium shrink-0">
                      {p.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <span className="text-xs text-gray-700">{p.user.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-100 flex justify-end gap-2">
          <button
            onClick={handleDelete}
            disabled={deleteEvent.isPending}
            className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors disabled:opacity-50"
            title="Delete event"
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-sm hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
