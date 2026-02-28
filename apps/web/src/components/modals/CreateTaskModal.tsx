import { X, Plus } from 'lucide-react';
import { useState } from 'react';
import { useCreateTask } from '../../hooks/useTasks';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import api from '../../lib/api';

interface Props {
  onClose: () => void;
  defaultProjectId?: string;
}

export default function CreateTaskModal({ onClose, defaultProjectId }: Props) {
  const { workspace, activeProjectId, setWorkspace } = useWorkspaceStore();
  const createTask = useCreateTask();
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    projectId: defaultProjectId ?? activeProjectId ?? '',
    status: 'NEW' as const,
    type: 'Operational',
    priority: 'normal',
    estimatedTime: '',
    dueDate: '',
    description: '',
  });

  const allProjects = workspace?.teams.flatMap((t) => t.projects) ?? [];

  const handleCreateProject = async () => {
    if (!newProjectName.trim() || !workspace) return;
    try {
      setError('');
      const { data: project } = await api.post('/projects', {
        name: newProjectName,
        color: '#6366f1',
      });
      // Add the new project to the *first* team only (default team)
      const updatedTeams = workspace.teams.map((team, idx) =>
        idx === 0
          ? { ...team, projects: [...team.projects, project] }
          : team
      );
      setWorkspace({ ...workspace, teams: updatedTeams });
      setForm(p => ({ ...p, projectId: project.id }));
      setIsCreatingProject(false);
      setNewProjectName('');
    } catch (err: any) {
      console.error('Failed to create project:', err);
      setError(err.response?.data?.message || 'Failed to create project');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.projectId) {
      setError('Title and project are required');
      return;
    }
    
    setError('');
    
    createTask.mutate({
      ...form,
      estimatedTime: form.estimatedTime ? parseInt(form.estimatedTime) : undefined,
      dueDate: form.dueDate || undefined,
    } as any, {
      onError: (err: any) => {
        console.error('Failed to create task:', err);
        const errorMsg = err.response?.data?.message || 'Failed to create task';
        setError(errorMsg);
      },
      onSuccess: (task) => {
        console.log('✅ Task created:', task);
        setTimeout(() => onClose(), 100);
      }
    });
  };

  const canSubmit = form.title && form.projectId && !createTask.isPending;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">New task</h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-gray-500">Title *</label>
            <input
              autoFocus
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="input mt-1"
              placeholder="Task title..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500">Project *</label>
              <div className="mt-1 flex items-center gap-2">
                <select
                  value={form.projectId}
                  onChange={(e) => setForm((p) => ({ ...p, projectId: e.target.value }))}
                  className="input flex-1"
                >
                  <option value="">Select project</option>
                  {allProjects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setIsCreatingProject(true)}
                  className="btn-ghost p-1"
                  title="Create project"
                >
                  <Plus size={14} />
                </button>
              </div>

              {isCreatingProject && (
                <div className="mt-2 flex gap-2">
                  <input
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    className="input flex-1"
                    placeholder="Project name..."
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleCreateProject}
                    className="btn-primary px-3"
                  >
                    <Plus size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingProject(false);
                      setNewProjectName('');
                    }}
                    className="btn-ghost px-2"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                className="input mt-1"
              >
                <option>Operational</option>
                <option>Design</option>
                <option>Important</option>
                <option>Bug</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500">Due date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                className="input mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500">Est. time (minutes)</label>
              <input
                type="number"
                value={form.estimatedTime}
                onChange={(e) => setForm((p) => ({ ...p, estimatedTime: e.target.value }))}
                className="input mt-1"
                placeholder="e.g. 60"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="input mt-1 h-20 resize-none"
              placeholder="Add a description..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={!canSubmit || createTask.isPending} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
              {createTask.isPending ? 'Creating...' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
