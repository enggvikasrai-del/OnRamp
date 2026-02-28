import { X } from 'lucide-react';
import { useState } from 'react';
import { useCreateEvent } from '../../hooks/useEvents';

interface Props { onClose: () => void; }

export default function EventModal({ onClose }: Props) {
  const createEvent = useCreateEvent();
  const [form, setForm] = useState({
    title: '', description: '',
    startTime: '', endTime: '',
    type: 'Meeting & Interview',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createEvent.mutate(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-semibold">Create event</h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-500">Title *</label>
            <input autoFocus value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="input mt-1" placeholder="Event title..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500">Start</label>
              <input type="datetime-local" value={form.startTime} onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))} className="input mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500">End</label>
              <input type="datetime-local" value={form.endTime} onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))} className="input mt-1" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500">Type</label>
            <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} className="input mt-1">
              <option>Meeting & Interview</option>
              <option>Webinar</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="input mt-1 h-20 resize-none" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">Create event</button>
          </div>
        </form>
      </div>
    </div>
  );
}
