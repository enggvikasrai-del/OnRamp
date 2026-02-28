import { X } from 'lucide-react';
import { useState } from 'react';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import api from '../../lib/api';

interface Props {
  onClose: () => void;
}

export default function CreateTeamModal({ onClose }: Props) {
  const { workspace, setWorkspace } = useWorkspaceStore();
  const [form, setForm] = useState({
    name: '',
    color: '#1A6CF8',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !workspace) return;

    setIsLoading(true);
    setError('');

    try {
      const { data: newTeam } = await api.post('/teams', {
        name: form.name,
        color: form.color,
        workspaceId: workspace.id,
      });

      // Update workspace with new team
      const updatedWorkspace = {
        ...workspace,
        teams: [...workspace.teams, { ...newTeam, projects: [] }],
      };
      setWorkspace(updatedWorkspace);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create team');
      console.error('Error creating team:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const canSubmit = form.name.trim() && !isLoading;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Create team</h2>
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-gray-500">Team name *</label>
            <input
              autoFocus
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input mt-1"
              placeholder="e.g. Design, Engineering, Marketing..."
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500">Color</label>
            <div className="flex gap-2 mt-2">
              {['#1A6CF8', '#FF6B6B', '#4ECDC4', '#95E1D3', '#FFA07A', '#6366F1'].map(
                (color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, color }))}
                    className="w-8 h-8 rounded-full border-2 transition-all"
                    style={{
                      backgroundColor: color,
                      borderColor: form.color === color ? '#000' : 'transparent',
                    }}
                    aria-label={`Color ${color}`}
                  />
                )
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating...' : 'Create team'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
