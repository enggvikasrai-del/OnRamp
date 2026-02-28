import { X, Plus, Check, Paperclip, Users, RefreshCw, UserPlus, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useTask, useUpdateTask, useDeleteTask } from '../../hooks/useTasks';
import { useUIStore } from '../../stores/uiStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { cn, formatDate, STATUS_COLORS, STATUS_LABELS } from '../../lib/utils';
import type { TaskStatus, User } from '../../types';
import api from '../../lib/api';

const STATUSES: TaskStatus[] = ['NEW', 'SCHEDULED', 'IN_PROGRESS', 'UNDER_REVIEW', 'COMPLETED', 'BLOCKED'];

export default function TaskModal() {
  const { activeTaskId, setActiveTaskId } = useUIStore();
  const { data: task, isLoading, refetch } = useTask(activeTaskId ?? '');
  const { workspace } = useWorkspaceStore();
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [newComment, setNewComment] = useState('');
  const [showAddCollaborator, setShowAddCollaborator] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');

  // Get workspace users for collaborator selection
  const workspaceUsers = workspace?.users ?? [];

  if (!activeTaskId) return null;

  const close = () => setActiveTaskId(null);

  if (isLoading || !task) {
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl w-full max-w-3xl h-3/4 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  const handleStatusChange = (status: TaskStatus) => {
    updateTask.mutate({ id: task.id, status });
  };

  const handleSubtaskToggle = async (subtaskId: string) => {
    await api.put(`/tasks/${task.id}/subtasks/${subtaskId}`);
    refetch();
  };

  const handleComment = () => {
    if (!newComment.trim()) return;
    api.post(`/tasks/${task.id}/comments`, { content: newComment });
    setNewComment('');
  };

  // Collaborator handlers
  const handleAddCollaborator = async () => {
    if (!selectedUserId) return;
    await api.post(`/tasks/${task.id}/collaborators`, { userId: selectedUserId });
    setSelectedUserId('');
    setShowAddCollaborator(false);
    refetch();
  };

  const handleRemoveCollaborator = async (userId: string) => {
    await api.delete(`/tasks/${task.id}/collaborators/${userId}`);
    refetch();
  };

  // Get current collaborator user IDs for filtering
  const collaboratorUserIds = task.collaborators?.map(c => c.user.id) ?? [];
  const availableUsers = workspaceUsers.filter(u => 
    u.id !== task.responsible?.id && !collaboratorUserIds.includes(u.id)
  );

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4 transition-opacity">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden shadow-elev-3 transition-shadow duration-200">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-gray-100">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-gray-900 leading-snug">{task.title}</h2>
            {task.project && (
              <div className="flex items-center gap-1.5 mt-1">
                <span className="w-2 h-2 rounded-full" style={{ background: task.project.color }} />
                <span className="text-sm text-gray-500">{task.project.name}</span>
              </div>
            )}
          </div>
          <button onClick={close} className="btn-ghost p-1.5 ml-3"><X size={18} /></button>
        </div>

        {/* Body — two cols */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: fields */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Status */}
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</label>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleStatusChange(s)}
                    className={cn(
                      'text-xs px-2.5 py-1 rounded-full font-medium border transition-all',
                      task.status === s
                        ? STATUS_COLORS[s] + ' border-transparent ring-2 ring-offset-1 ring-brand-500'
                        : 'border-gray-200 text-gray-500 hover:border-gray-300'
                    )}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-4">
              <MetaField label="Type">{task.type}</MetaField>
              <MetaField label="Priority">{task.priority}</MetaField>
              <MetaField label="Due date">{formatDate(task.dueDate) || '—'}</MetaField>
              <MetaField label="Responsible">{task.responsible?.name || '—'}</MetaField>
              <MetaField label="Reporter">{task.reporter?.name || '—'}</MetaField>
            </div>

            {/* Collaborators */}
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <Users size={12} /> Collaborators
              </label>
              <div className="mt-2 space-y-2">
                {/* Current collaborators */}
                {task.collaborators && task.collaborators.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {task.collaborators.map((collab) => (
                      <div
                        key={collab.user.id}
                        className="flex items-center gap-1.5 px-2 py-1 bg-gray-100 rounded-full text-sm"
                      >
                        {collab.user.avatar ? (
                          <img
                            src={collab.user.avatar}
                            alt={collab.user.name}
                            className="w-5 h-5 rounded-full"
                          />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center">
                            {collab.user.name[0].toUpperCase()}
                          </div>
                        )}
                        <span className="text-gray-700">{collab.user.name}</span>
                        <button
                          onClick={() => handleRemoveCollaborator(collab.user.id)}
                          className="ml-1 text-gray-400 hover:text-red-500"
                        >
                          <XCircle size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">No collaborators yet</p>
                )}

                {/* Add collaborator */}
                {showAddCollaborator ? (
                  <div className="flex gap-2 items-center">
                    <select
                      value={selectedUserId}
                      onChange={(e) => setSelectedUserId(e.target.value)}
                      className="input flex-1 text-sm"
                    >
                      <option value="">Select user...</option>
                      {availableUsers.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name} ({user.email})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleAddCollaborator}
                      disabled={!selectedUserId}
                      className="btn-primary px-3 py-1.5 text-sm disabled:opacity-50"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        setShowAddCollaborator(false);
                        setSelectedUserId('');
                      }}
                      className="btn-ghost px-2 py-1.5 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddCollaborator(true)}
                    disabled={availableUsers.length === 0}
                    className="text-sm text-brand-500 hover:underline flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <UserPlus size={14} /> Add collaborator
                  </button>
                )}
              </div>
            </div>

            {/* Description */}
            {task.description && (
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Description</label>
                <p className="mt-2 text-sm text-gray-700 leading-relaxed">{task.description}</p>
              </div>
            )}

            {/* Subtasks */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subtasks ({task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length})
                </label>
                <div className="flex items-center gap-1">
                <button className="text-xs text-brand-500 hover:underline flex items-center gap-1" onClick={() => {
                    if (newSubtaskTitle.trim()) {
                      api.post(`/tasks/${task.id}/subtasks`, { title: newSubtaskTitle }).then(() => {
                        setNewSubtaskTitle('');
                        refetch();
                      });
                    }
                  }}>
                  <Plus size={12} /> Add subtask
                </button>
                <input
                  type="text"
                  placeholder="New subtask"
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  className="input input-sm flex-1"
                />
              </div>
              </div>
              <div className="mt-2 space-y-1.5">
                {task.subtasks.map((sub) => (
                  <label key={sub.id} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => handleSubtaskToggle(sub.id)}
                      className="rounded text-brand-500"
                    />
                    <span className={cn('text-sm', sub.completed && 'line-through text-gray-400')}>
                      {sub.title}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Attachments */}
            {task.attachments.length > 0 && (
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Files ({task.attachments.length})
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {task.attachments.map((att) => (
                    <a
                      key={att.id}
                      href={att.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-sm text-gray-700"
                    >
                      <Paperclip size={14} className="text-gray-400" />
                      <span className="truncate">{att.name}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: activity */}
          <div className="w-72 border-l border-gray-100 flex flex-col">
            <div className="p-4 border-b border-gray-100">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {task.comments?.map((c) => (
                <div key={c.id} className="text-sm">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <div className="w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center">
                      {c.author.name[0].toUpperCase()}
                    </div>
                    <span className="font-medium text-gray-700 text-xs">{c.author.name}</span>
                  </div>
                  <p className="text-gray-600 text-xs leading-relaxed pl-6">{c.content}</p>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-gray-100">
              <div className="flex gap-2">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                  placeholder="Type a message..."
                  className="input flex-1 text-xs"
                />
                <button onClick={handleComment} className="btn-primary px-3 py-2 text-xs">Send</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm text-gray-800">{children}</p>
    </div>
  );
}
