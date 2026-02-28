import { useState } from 'react';
import { X, Plus, CalendarDays, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { useCreateEvent, useCheckAvailability, useFindAvailableSlots } from '../../hooks/useEvents';
import api from '../../lib/api';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import dayjs from 'dayjs';
import type { User } from '../../types';

interface CreateEventModalProps {
  onClose: () => void;
  defaultDate?: string;
  projectId?: string;
}

export default function CreateEventModal({ onClose, defaultDate, projectId }: CreateEventModalProps) {
  const { workspace } = useWorkspaceStore();
  const createEvent = useCreateEvent();
  const checkAvailability = useCheckAvailability();
  const findAvailableSlots = useFindAvailableSlots();
  
  const [form, setForm] = useState({
    name: '',
    date: defaultDate ?? dayjs().format('YYYY-MM-DD'),
    startTime: '10:00',
    endTime: '11:00',
    type: 'Meeting & Interview' as 'Meeting & Interview' | 'Webinar' | 'Other',
    selectedUserIds: [] as string[],
    agenda: '',
    recurring: 'never' as string,
  });

  const [error, setError] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [availabilityStatus, setAvailabilityStatus] = useState<{
    checked: boolean;
    available: boolean;
    reason?: string;
    busySlots?: any[];
  } | null>(null);
  const [availableSlots, setAvailableSlots] = useState<{ start: string; end: string }[]>([]);

  const handleSelectUser = (userId: string) => {
    setForm(p => ({
      ...p,
      selectedUserIds: p.selectedUserIds.includes(userId)
        ? p.selectedUserIds.filter(id => id !== userId)
        : [...p.selectedUserIds, userId]
    }));
  };

  // Check Google Calendar availability when time changes
  const handleTimeChange = async (field: 'startTime' | 'endTime', value: string) => {
    setForm(p => ({ ...p, [field]: value }));
    
    // Reset availability when time changes
    setAvailabilityStatus(null);
    
    // Auto-check availability after both times are set
    const newForm = { ...form, [field]: value };
    if (newForm.startTime && newForm.endTime && newForm.date) {
      const startDateTime = `${newForm.date}T${newForm.startTime}:00Z`;
      const endDateTime = `${newForm.date}T${newForm.endTime}:00Z`;
      
      try {
        const result = await checkAvailability.mutateAsync({ startTime: startDateTime, endTime: endDateTime });
        setAvailabilityStatus(result);
      } catch (err) {
        console.error('Failed to check availability:', err);
      }
    }
  };

  // Find available slots
  const handleFindAvailableSlots = async () => {
    try {
      const result = await findAvailableSlots.mutateAsync({ 
        date: form.date, 
        duration: 60 
      });
      setAvailableSlots(result.slots || []);
    } catch (err) {
      console.error('Failed to find available slots:', err);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) {
      setError('Event name is required');
      return;
    }

    const startDateTime = `${form.date}T${form.startTime}:00Z`;
    const endDateTime = `${form.date}T${form.endTime}:00Z`;

    createEvent.mutate({
      title: form.name,
      startTime: startDateTime,
      endTime: endDateTime,
      type: form.type,
      description: form.agenda,
      participantIds: form.selectedUserIds,
      projectId,
    } as any, {
      onSuccess: () => {
        onClose();
      },
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to create event');
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Create event</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Event name */}
          <div>
            <input
              autoFocus
              value={form.name}
              onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
              className="w-full text-base border-b border-gray-200 pb-2 outline-none focus:border-blue-500 transition-colors"
              placeholder="Event name"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm(p => ({ ...p, date: e.target.value }))}
                className="input mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500">Time</label>
              <div className="flex gap-2 items-center mt-1">
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => handleTimeChange('startTime', e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-400">to</span>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => handleTimeChange('endTime', e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Google Calendar Availability Status */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-gray-500">Calendar Availability</label>
              <button
                type="button"
                onClick={handleFindAvailableSlots}
                disabled={findAvailableSlots.isPending}
                className="text-xs text-blue-600 hover:underline flex items-center gap-1 disabled:opacity-50"
              >
                <Clock size={12} />
                {findAvailableSlots.isPending ? 'Finding slots...' : 'Find available slots'}
              </button>
            </div>
            
            {/* Availability Status Display */}
            {availabilityStatus && (
              <div className={`flex items-center gap-2 p-2 rounded-lg text-sm ${
                availabilityStatus.available 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {availabilityStatus.available ? (
                  <CheckCircle size={16} />
                ) : (
                  <AlertCircle size={16} />
                )}
                <span>
                  {availabilityStatus.reason === 'not_connected' 
                    ? 'Google Calendar not connected' 
                    : availabilityStatus.available 
                      ? 'Time slot is available' 
                      : `Busy - ${availabilityStatus.busySlots?.length || 0} conflicting event(s)`
                  }
                </span>
              </div>
            )}

            {/* Available Slots */}
            {availableSlots.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
                <p className="text-xs text-blue-700 font-medium mb-1">Available time slots:</p>
                <div className="flex flex-wrap gap-1">
                  {availableSlots.slice(0, 5).map((slot, idx) => {
                    const slotStart = new Date(slot.start);
                    const slotEnd = new Date(slot.end);
                    return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setForm(p => ({
                          ...p,
                          startTime: slotStart.toTimeString().slice(0, 5),
                          endTime: slotEnd.toTimeString().slice(0, 5),
                        }));
                        setAvailabilityStatus({ checked: true, available: true, reason: 'free' });
                      }}
                      className="text-xs px-2 py-1 bg-white border border-blue-300 rounded text-blue-700 hover:bg-blue-100"
                    >
                      {slotStart.toTimeString().slice(0, 5)} - {slotEnd.toTimeString().slice(0, 5)}
                    </button>
                    );
                  })}
                </div>
                {availableSlots.length > 5 && (
                  <p className="text-xs text-blue-600 mt-1">+{availableSlots.length - 5} more slots</p>
                )}
              </div>
            )}
          </div>

          {/* Event type */}
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-2">Event type</label>
            <div className="flex gap-2">
              {(['Meeting & Interview', 'Webinar', 'Other'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, type }))}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
                    form.type === type
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Participants */}
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-2">Participants</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="input text-left active:outline-none"
              >
                {form.selectedUserIds.length === 0 ? 'Select participants...' : `${form.selectedUserIds.length} selected`}
              </button>
              {showUserDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                  {workspace?.users.map(user => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => handleSelectUser(user.id)}
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors flex items-center gap-2 ${
                        form.selectedUserIds.includes(user.id) ? 'bg-blue-50' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={form.selectedUserIds.includes(user.id)}
                        readOnly
                        className="rounded w-4 h-4"
                      />
                      <span className="flex-1">{user.name}</span>
                      <span className="text-xs text-gray-400">{user.email}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {form.selectedUserIds.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {form.selectedUserIds.map(userId => {
                  const user = workspace?.users.find(u => u.id === userId);
                  return (
                    <div
                      key={userId}
                      className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full flex items-center gap-1"
                    >
                      {user?.name}
                      <button
                        type="button"
                        onClick={() => handleSelectUser(userId)}
                        className="hover:text-blue-900"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Google Meet info */}
          {(form.type === 'Meeting & Interview' || form.type === 'Webinar') && (
            <div className="flex items-center gap-2 py-2 px-3 bg-blue-50 rounded-lg text-sm text-blue-700 border border-blue-100">
              <CalendarDays size={14} />
              <span>Google Meet link will be generated automatically</span>
            </div>
          )}

          {/* Agenda */}
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-2">Agenda</label>
            <textarea
              rows={3}
              value={form.agenda}
              onChange={(e) => setForm(p => ({ ...p, agenda: e.target.value }))}
              placeholder="Add agenda or description..."
              className="input resize-none"
            />
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center pt-4 border-t border-gray-100">
            <button type="button" className="text-xs text-gray-500">Don't repeat</button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createEvent.isPending}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {createEvent.isPending ? 'Creating...' : 'Create event'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
