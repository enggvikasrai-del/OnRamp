import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useUIStore } from '../stores/uiStore';
import { useWorkspaceStore } from '../stores/workspaceStore';
import { useTasks } from '../hooks/useTasks';
import { useEvents } from '../hooks/useEvents';
import { useRealtimeTasks, useRealtimeEvents } from '../hooks/useRealtimeTasks';
import { useNotifications } from '../hooks/useNotifications';
import { joinProject, leaveProject } from '../lib/socket';
import TopBar from '../components/layout/TopBar';
import TimelineView from '../components/timeline/TimelineView';
import KanbanBoard from '../components/kanban/KanbanBoard';
import TableView from '../components/tasks/TableView';
import WaitingList from '../components/waitinglist/WaitingList';
import TaskModal from '../components/modals/TaskModal';
import CreateTaskModal from '../components/modals/CreateTaskModal';
import CreateEventModal from '../components/events/CreateEventModal';
import { useEffect } from 'react';
import dayjs from 'dayjs';

export default function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { viewMode, activeTaskId, currentDate } = useUIStore();
  const { setActiveProject } = useWorkspaceStore();
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showCreateEvent, setShowCreateEvent] = useState(false);

  // Enable notifications
  useNotifications();

  useEffect(() => {
    if (projectId) {
      setActiveProject(projectId);
      joinProject(projectId);
      return () => {
        leaveProject(projectId);
      };
    }
  }, [projectId, setActiveProject]);

  const { data: tasks = [] } = useTasks(projectId);
  const weekStart = dayjs(currentDate).startOf('week').add(1, 'day').toISOString();
  const weekEnd = dayjs(currentDate).endOf('week').add(1, 'day').toISOString();
  const { data: events = [] } = useEvents(weekStart, weekEnd);

  // Enable real-time updates
  useRealtimeTasks(projectId);
  useRealtimeEvents(weekStart, weekEnd);

  return (
    <div className="flex flex-col h-full">
      <TopBar onAddTask={() => setShowCreateTask(true)} onAddEvent={() => setShowCreateEvent(true)} />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-hidden flex flex-col">
          {viewMode === 'timeline' && (
            <TimelineView
              tasks={tasks}
              events={events}
              onTaskClick={(id) => useUIStore.getState().setActiveTaskId(id)}
            />
          )}
          {viewMode === 'kanban' && <KanbanBoard tasks={tasks} />}
          {viewMode === 'table' && <TableView tasks={tasks} />}
        </div>
        <WaitingList />
      </div>

      {activeTaskId && <TaskModal />}
      {showCreateTask && (
        <CreateTaskModal
          defaultProjectId={projectId}
          onClose={() => setShowCreateTask(false)}
        />
      )}
      {showCreateEvent && (
        <CreateEventModal
          projectId={projectId}
          onClose={() => setShowCreateEvent(false)}
        />
      )}
    </div>
  );
}
