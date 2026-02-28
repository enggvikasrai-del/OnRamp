import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MessageCircle, Paperclip, Clock } from 'lucide-react';
import { cn, formatDate, formatTime, STATUS_COLORS, STATUS_LABELS } from '../../lib/utils';
import type { Task } from '../../types';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });

  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={cn(
        'kanban-card',
        isDragging && 'dragging'
      )}
    >
      {/* Project tag */}
      {task.project && (
        <div className="flex items-center gap-1.5 mb-2">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: task.project.color }}
          />
          <span className="text-xs text-gray-500">{task.project.name}</span>
        </div>
      )}

      <p className="text-sm font-medium text-gray-800 leading-snug mb-2">{task.title}</p>

      {/* Status badge */}
      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', STATUS_COLORS[task.status])}>
        {STATUS_LABELS[task.status]}
      </span>

      {/* Footer */}
      <div className="flex items-center justify-between mt-2.5">
        <div className="flex items-center gap-2 text-gray-400">
          {task._count?.comments ? (
            <span className="flex items-center gap-0.5 text-xs">
              <MessageCircle size={11} /> {task._count.comments}
            </span>
          ) : null}
          {task.attachments?.length ? (
            <span className="flex items-center gap-0.5 text-xs">
              <Paperclip size={11} /> {task.attachments.length}
            </span>
          ) : null}
          {task.estimatedTime ? (
            <span className="flex items-center gap-0.5 text-xs">
              <Clock size={11} /> {formatTime(task.estimatedTime)}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          {task.dueDate && (
            <span className="text-xs text-gray-400">{formatDate(task.dueDate)}</span>
          )}
          {task.responsible && (
            <div className="w-6 h-6 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-medium">
              {task.responsible.name[0].toUpperCase()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
