import { X, Plus, Search } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useTasks } from '../../hooks/useTasks';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { cn, formatDate, formatTime, STATUS_COLORS, STATUS_LABELS } from '../../lib/utils';
import type { Task } from '../../types';

export default function WaitingList() {
  const { waitingListOpen, toggleWaitingList, setActiveTaskId } = useUIStore();
  const { activeProjectId } = useWorkspaceStore();
  const { data: tasks = [] } = useTasks(activeProjectId ?? undefined);

  const unscheduled = tasks.filter((t) => !t.scheduledDate && t.status !== 'COMPLETED');

  if (!waitingListOpen) return null;

  return (
    <aside className="w-72 bg-white/90 backdrop-blur-sm border-l border-gray-200 flex flex-col shrink-0 shadow-elev-2 transition-all duration-200">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-gray-800">Waiting list</span>
          <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
            {unscheduled.length}
          </span>
        </div>
        <div className="flex gap-1">
          <button className="btn-ghost p-1.5"><Plus size={15} /></button>
          <button className="btn-ghost p-1.5"><Search size={15} /></button>
          <button onClick={toggleWaitingList} className="btn-ghost p-1.5">
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {unscheduled.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-8">No unscheduled tasks</p>
        )}
        {unscheduled.map((task) => (
          <WaitingCard key={task.id} task={task} onClick={() => setActiveTaskId(task.id)} />
        ))}
      </div>
    </aside>
  );
}

function WaitingCard({ task, onClick }: { task: Task; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="card p-3 cursor-pointer hover:shadow-elev-2 transition-shadow duration-150"
    >
      {task.responsible && (
        <div className="flex items-center gap-1.5 mb-1.5">
          <div className="w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-medium">
            {task.responsible.name[0].toUpperCase()}
          </div>
          <span className="text-xs text-gray-500">{task.responsible.name}</span>
        </div>
      )}
      <p className="text-sm font-medium text-gray-800 leading-snug">{task.title}</p>
      {task.project && (
        <div className="flex items-center gap-1 mt-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: task.project.color }} />
          <span className="text-xs text-gray-400">{task.project.name}</span>
        </div>
      )}
      <div className="flex items-center justify-between mt-2">
        <span className={cn('text-xs px-1.5 py-0.5 rounded-full', STATUS_COLORS[task.status])}>
          {STATUS_LABELS[task.status]}
        </span>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          {task.estimatedTime && <span>{formatTime(task.estimatedTime)}</span>}
          {task.dueDate && <span>{formatDate(task.dueDate)}</span>}
        </div>
      </div>
    </div>
  );
}
