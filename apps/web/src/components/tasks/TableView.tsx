import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useUpdateTask } from '../../hooks/useTasks';
import { cn, formatDate, formatTime, STATUS_COLORS, STATUS_LABELS } from '../../lib/utils';
import type { Task, TaskStatus } from '../../types';

const STATUS_GROUPS: { status: TaskStatus; label: string }[] = [
  { status: 'IN_PROGRESS', label: 'In Progress' },
  { status: 'NEW', label: 'Active' },
  { status: 'SCHEDULED', label: 'Scheduled' },
  { status: 'UNDER_REVIEW', label: 'Under Review' },
  { status: 'COMPLETED', label: 'Completed' },
];

export default function TableView({ tasks }: { tasks: Task[] }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const { setActiveTaskId } = useUIStore();
  const updateTask = useUpdateTask();

  const toggle = (s: string) => setCollapsed((p) => ({ ...p, [s]: !p[s] }));

  const byStatus = (s: TaskStatus) => tasks.filter((t) => t.status === s);

  return (
    <div className="flex-1 overflow-auto px-4 py-3">
      <table className="w-full bg-white shadow-elev-1 rounded-xl overflow-hidden transition-colors">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left text-xs font-medium text-gray-500 pb-2 pl-2 w-8"></th>
            <th className="text-left text-xs font-medium text-gray-500 pb-2">Task</th>
            <th className="text-left text-xs font-medium text-gray-500 pb-2 w-32">Status</th>
            <th className="text-left text-xs font-medium text-gray-500 pb-2 w-28">Type</th>
            <th className="text-left text-xs font-medium text-gray-500 pb-2 w-28">Due date</th>
            <th className="text-left text-xs font-medium text-gray-500 pb-2 w-24">Est. time</th>
            <th className="text-left text-xs font-medium text-gray-500 pb-2 w-32">Responsible</th>
          </tr>
        </thead>
        <tbody>
          {STATUS_GROUPS.map(({ status, label }) => {
            const group = byStatus(status);
            if (group.length === 0) return null;
            const isCollapsed = collapsed[status];

            return (
              <>
                <tr key={status} className="cursor-pointer hover:bg-gray-100 transition-colors duration-150" onClick={() => toggle(status)}>
                  <td colSpan={7} className="py-2 pl-2">
                    <div className="flex items-center gap-2">
                      {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                      <span className="text-sm font-semibold text-gray-700">{label}</span>
                      <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-2">{group.length}</span>
                    </div>
                  </td>
                </tr>

                {!isCollapsed && group.map((task) => (
                  <tr
                    key={task.id}
                    className="border-b border-gray-50 hover:bg-gray-100 cursor-pointer transition-colors duration-150"
                    onClick={() => setActiveTaskId(task.id)}
                  >
                    <td className="py-2 pl-2">
                      <input type="checkbox" checked={task.status === 'COMPLETED'} readOnly className="rounded" />
                    </td>
                    <td className="py-2">
                      <div className="flex items-center gap-2">
                        {task.project && (
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: task.project.color }} />
                        )}
                        <span className="text-sm text-gray-800">{task.title}</span>
                      </div>
                    </td>
                    <td className="py-2">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', STATUS_COLORS[task.status])}>
                        {STATUS_LABELS[task.status]}
                      </span>
                    </td>
                    <td className="py-2 text-sm text-gray-500">{task.type}</td>
                    <td className="py-2 text-sm text-gray-500">{formatDate(task.dueDate)}</td>
                    <td className="py-2 text-sm text-gray-500">{task.estimatedTime ? formatTime(task.estimatedTime) : '—'}</td>
                    <td className="py-2">
                      {task.responsible && (
                        <div className="flex items-center gap-1.5">
                          <div className="w-6 h-6 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center">
                            {task.responsible.name[0].toUpperCase()}
                          </div>
                          <span className="text-xs text-gray-600 truncate max-w-20">{task.responsible.name}</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}

                {!isCollapsed && (
                  <tr>
                    <td colSpan={7} className="py-1 pl-8">
                      <button className="text-xs text-gray-400 hover:text-brand-500">+ Add task</button>
                    </td>
                  </tr>
                )}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
