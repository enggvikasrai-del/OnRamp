import { useState } from 'react';
import { X, Plus, GripVertical, Trash2 } from 'lucide-react';
import { SketchPicker } from 'react-color';

interface Status {
  id: string;
  name: string;
  color: string;
  order: number;
}

interface EditStatusesModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialStatuses?: Status[];
  onSave?: (statuses: Status[]) => void;
}

const DEFAULT_STATUSES: Status[] = [
  { id: '1', name: 'New', color: '#E5E7EB', order: 1 },
  { id: '2', name: 'Scheduled', color: '#3B82F6', order: 2 },
  { id: '3', name: 'In Progress', color: '#F59E0B', order: 3 },
  { id: '4', name: 'Under Review', color: '#8B5CF6', order: 4 },
  { id: '5', name: 'Completed', color: '#10B981', order: 5 },
  { id: '6', name: 'Blocked', color: '#EF4444', order: 6 },
];

export default function EditStatusesModal({
  isOpen,
  onClose,
  initialStatuses = DEFAULT_STATUSES,
  onSave,
}: EditStatusesModalProps) {
  const [statuses, setStatuses] = useState<Status[]>(initialStatuses);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [editingColorId, setEditingColorId] = useState<string | null>(null);

  const moveStatus = (fromIndex: number, toIndex: number) => {
    const newStatuses = [...statuses];
    const [moved] = newStatuses.splice(fromIndex, 1);
    newStatuses.splice(toIndex, 0, moved);
    newStatuses.forEach((s, i) => (s.order = i + 1));
    setStatuses(newStatuses);
  };

  const updateStatusName = (id: string, name: string) => {
    setStatuses(
      statuses.map((s) => (s.id === id ? { ...s, name } : s))
    );
  };

  const updateStatusColor = (id: string, color: string) => {
    setStatuses(
      statuses.map((s) => (s.id === id ? { ...s, color } : s))
    );
    setEditingColorId(null);
  };

  const deleteStatus = (id: string) => {
    if (statuses.length <= 1) return; // Keep at least one status
    setStatuses(statuses.filter((s) => s.id !== id));
  };

  const addStatus = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newStatus: Status = {
      id: newId,
      name: 'New Status',
      color: '#6B7280',
      order: statuses.length + 1,
    };
    setStatuses([...statuses, newStatus]);
  };

  const handleSave = () => {
    onSave?.(statuses);
    localStorage.setItem('project_statuses', JSON.stringify(statuses));
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl max-h-96 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Edit Statuses</h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {statuses.map((status, index) => (
            <div
              key={status.id}
              draggable
              onDragStart={() => setDraggedId(status.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                const draggedIndex = statuses.findIndex((s) => s.id === draggedId);
                if (draggedIndex !== index) {
                  moveStatus(draggedIndex, index);
                }
                setDraggedId(null);
              }}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                draggedId === status.id ? 'bg-gray-50 border-gray-300' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Drag handle */}
              <button className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                <GripVertical size={16} />
              </button>

              {/* Color picker */}
              <div className="relative">
                <button
                  onClick={() =>
                    setEditingColorId(editingColorId === status.id ? null : status.id)
                  }
                  className="w-6 h-6 rounded-lg border-2 border-gray-300 hover:border-gray-400 transition-colors"
                  style={{ backgroundColor: status.color }}
                />
                {editingColorId === status.id && (
                  <div className="absolute top-8 left-0 z-50 bg-white rounded-lg shadow-lg p-3 border border-gray-200">
                    <SketchPicker
                      color={status.color}
                      onChangeComplete={(color: any) =>
                        updateStatusColor(status.id, color.hex)
                      }
                    />
                  </div>
                )}
              </div>

              {/* Name */}
              <input
                type="text"
                value={status.name}
                onChange={(e) => updateStatusName(status.id, e.target.value)}
                className="flex-1 px-2 py-1 text-sm border border-gray-200 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
              />

              {/* Delete button */}
              <button
                onClick={() => deleteStatus(status.id)}
                disabled={statuses.length <= 1}
                className="text-gray-400 hover:text-red-600 disabled:opacity-30 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-4 py-3 flex gap-2">
          <button
            onClick={addStatus}
            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus size={14} />
            Add Status
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
