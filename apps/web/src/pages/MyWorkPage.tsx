import { useState } from 'react';
import dayjs from 'dayjs';
import { useMyWork } from '../hooks/useTasks';
import { useEvents } from '../hooks/useEvents';
import { useUIStore } from '../stores/uiStore';
import TopBar from '../components/layout/TopBar';
import TableView from '../components/tasks/TableView';
import KanbanBoard from '../components/kanban/KanbanBoard';
import PersonalCalendar from '../components/calendar/PersonalCalendar';
import TaskModal from '../components/modals/TaskModal';
import CreateTaskModal from '../components/modals/CreateTaskModal';

export default function MyWorkPage() {
  const { viewMode, activeTaskId, currentDate } = useUIStore();
  const { data: tasks = [] } = useMyWork();
  const [showCreate, setShowCreate] = useState(false);

  const weekStart = dayjs(currentDate).startOf('week').toISOString();
  const weekEnd = dayjs(currentDate).endOf('week').toISOString();
  const { data: events = [] } = useEvents(weekStart, weekEnd);

  return (
    <div className="flex flex-col h-full">
      <TopBar
        onAddTask={() => setShowCreate(true)}
        onAddEvent={() => {}} // Events not applicable for My Work
        title="My Work"
      />
      <div className="flex-1 overflow-hidden">
        {viewMode === 'table' && <TableView tasks={tasks} />}
        {viewMode === 'kanban' && <KanbanBoard tasks={tasks} />}
        {viewMode === 'timeline' && (
          <PersonalCalendar
            tasks={tasks}
            events={events}
            onTaskClick={(id) => useUIStore.getState().setActiveTaskId(id)}
          />
        )}
      </div>
      {activeTaskId && <TaskModal />}
      {showCreate && <CreateTaskModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
