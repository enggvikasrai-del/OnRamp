import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronDown, Plus, Settings, User, LayoutDashboard, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { cn } from '../../lib/utils';
import CreateTeamModal from '../modals/CreateTeamModal';

export default function Sidebar() {
  const { workspace } = useWorkspaceStore();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { user, logout } = useAuthStore();
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [expandedTeams, setExpandedTeams] = useState<Record<string, boolean>>({});
  const [showCreateTeam, setShowCreateTeam] = useState(false);

  const toggleTeam = (id: string) =>
    setExpandedTeams((p) => ({ ...p, [id]: !p[id] }));

  // Show loading state while workspace is being fetched
  if (!workspace) {
    return (
      <aside className={cn(
        'sidebar-glass text-white flex flex-col transition-all duration-200 shrink-0 backdrop-blur-xs',
        sidebarCollapsed ? 'w-14' : 'w-64'
      )}>
        <div className="flex items-center gap-2 px-3 py-4 border-b border-white/10">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 animate-pulse">
            OR
          </div>
          {!sidebarCollapsed && <div className="h-4 w-24 bg-white/20 rounded animate-pulse" />}
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        </div>
      </aside>
    );
  }

  return (
    <aside
      className={cn(
        'sidebar-glass text-white flex flex-col transition-all duration-200 shrink-0 backdrop-blur-xs',
        sidebarCollapsed ? 'w-14' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 px-3 py-4 border-b border-white/10">
        <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center font-bold text-sm shrink-0">
          OR
        </div>
        {!sidebarCollapsed && (
          <span className="font-semibold text-sm truncate">{workspace.name}</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2">
        {/* My Work */}
        <Link
          to="/my-work"
          className={cn(
            'flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-white/10 rounded-lg mx-1 transition-colors',
            !projectId && 'bg-white/10'
          )}
        >
          <LayoutDashboard size={16} className="shrink-0" />
          {!sidebarCollapsed && <span>My Work</span>}
        </Link>

        {!sidebarCollapsed && (
          <>
            {/* Teams + Projects */}
            <div className="mt-3">
              <div className="flex items-center justify-between px-3 py-1">
                <span className="text-xs text-white/40 uppercase tracking-wider">Teams</span>
                <button 
                  onClick={() => setShowCreateTeam(true)}
                  className="hover:text-white text-white/40 hover:bg-white/10 p-1 rounded transition-colors"
                  title="Create team"
                >
                  <Plus size={12} />
                </button>
              </div>

              {workspace.teams.map((team) => (
                <div key={team.id}>
                  <button
                    onClick={() => toggleTeam(team.id)}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg mx-1 transition-colors"
                  >
                    <ChevronDown
                      size={14}
                      className={cn('transition-transform', !expandedTeams[team.id] && '-rotate-90')}
                    />
                    <span className="truncate font-medium">{team.name}</span>
                  </button>

                  {expandedTeams[team.id] !== false && team.projects?.map((project) => (
                    <Link
                      key={project.id}
                      to={`/project/${project.id}`}
                      className={cn(
                        'flex items-center gap-2 pl-8 pr-3 py-1.5 text-sm text-white/60 hover:text-white hover:bg-white/5 rounded-lg mx-1 transition-colors',
                        projectId === project.id && 'text-white bg-white/10'
                      )}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: project.color }}
                      />
                      <span className="truncate">{project.name}</span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-2">
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-2 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <User size={16} className="shrink-0" />
          {!sidebarCollapsed && <span className="truncate">{user?.name}</span>}
        </button>
      </div>

      {showCreateTeam && <CreateTeamModal onClose={() => setShowCreateTeam(false)} />}
    </aside>
  );
}
