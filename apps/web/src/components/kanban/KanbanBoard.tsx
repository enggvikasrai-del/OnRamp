import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { useUpdateTask } from '../../hooks/useTasks';
import { useUIStore } from '../../stores/uiStore';
import TaskCard from '../tasks/TaskCard';
import type { Task, TaskStatus } from '../../types';
import { STATUS_LABELS } from '../../lib/utils';

const COLUMNS: TaskStatus[] = ['NEW', 'SCHEDULED', 'IN_PROGRESS', 'UNDER_REVIEW', 'COMPLETED'];

const COLUMN_COLORS: Record<string, string> = {
  NEW: 'border-t-gray-400',
  SCHEDULED: 'border-t-blue-400',
  IN_PROGRESS: 'border-t-yellow-400',
  UNDER_REVIEW: 'border-t-purple-400',
  COMPLETED: 'border-t-green-400',
};

interface KanbanBoardProps {
  tasks: Task[];
}

export default function KanbanBoard({ tasks }: KanbanBoardProps) {
  const updateTask = useUpdateTask();
  const { setActiveTaskId } = useUIStore();

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;
    if (COLUMNS.includes(newStatus)) {
      updateTask.mutate({ id: taskId, status: newStatus });
    }
  };

  const byStatus = (status: TaskStatus) => tasks.filter((t) => t.status === status);

  return (
    <div className="flex gap-3 p-4 h-full overflow-x-auto">
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        {COLUMNS.map((status) => {
          const col = byStatus(status);
          return (
            <div
              key={status}
              className={`flex flex-col bg-gray-50 rounded-xl border border-gray-200 border-t-4 ${COLUMN_COLORS[status]} min-w-64 w-64 shrink-0`}
            >
              <div className="flex items-center justify-between px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-gray-700">{STATUS_LABELS[status]}</span>
                  <span className="bg-gray-200 text-gray-600 text-xs px-1.5 py-0.5 rounded-full">
                    {col.length}
                  </span>
                </div>
                <button className="text-gray-400 hover:text-gray-600"><Plus size={15} /></button>
              </div>

              <SortableContext items={col.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-2 min-h-20">
                  {col.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onClick={() => setActiveTaskId(task.id)}
                    />
                  ))}
                </div>
              </SortableContext>

              {/* Drop zone */}
              <div
                id={status}
                className="h-8 mx-2 mb-2 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center"
              >
                <span className="text-xs text-gray-400">Drop here</span>
              </div>
            </div>
          );
        })}
      </DndContext>
    </div>
  );
}
