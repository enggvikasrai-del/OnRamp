import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useWorkspace } from '../../hooks/useWorkspace';

interface AppShellProps {
  children?: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  useWorkspace(); // boot workspace data
  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-white to-gray-100 transition-colors">
      <Sidebar />
      <main className="flex-1 overflow-hidden flex flex-col">
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
