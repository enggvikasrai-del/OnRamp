/**
 * Debug utility for testing all features
 * Run in browser console: window.__debug.test()
 */

interface DebugApi {
  test: () => Promise<void>;
  loginAndTest: (email: string, password: string) => Promise<void>;
  showWorkspace: () => Promise<void>;
  createTeam: (name: string) => Promise<void>;
  createProject: (teamId: string, name: string) => Promise<void>;
  createTask: (projectId: string, name: string) => Promise<void>;
  getTasks: (projectId: string) => Promise<void>;
  log: (...args: any[]) => void;
}

// Extend window interface for debug globals
declare global {
  interface Window {
    __workspace?: any;
    __projectId?: string;
    __taskId?: string;
    __tasks?: any[];
  }
}

const log = (...args: any[]) => console.log('[DEBUG]', ...args);
const err = (...args: any[]) => console.error('[ERROR]', ...args);
const success = (...args: any[]) => console.log('%c✅ ' + args[0], 'color: green', ...args.slice(1));

const debug: DebugApi = {
  log,
  
  async loginAndTest(email: string, password: string) {
    try {
      log('Logging in as', email);
      const resp = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        err('Login failed:', data);
        return;
      }
      success('Login successful');
      localStorage.setItem('token', data.accessToken);
      await this.showWorkspace();
    } catch (e) {
      err('Login error:', e);
    }
  },

  async showWorkspace() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        err('No token found. Login first');
        return;
      }
      
      log('Fetching workspace...');
      const resp = await fetch('http://localhost:3001/api/workspaces/me', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const ws = await resp.json();
      
      if (!resp.ok) {
        err('Failed to fetch workspace:', ws);
        return;
      }
      
      success('Workspace found:', ws.name);
      log('Teams:', ws.teams.length);
      ws.teams.forEach((t: any) => log(`  - ${t.name} (${t.projects.length} projects)`));
      log('Users:', ws.users.length);
      window.__workspace = ws;
    } catch (e) {
      err('Workspace fetch error:', e);
    }
  },

  async createTeam(name: string) {
    try {
      const token = localStorage.getItem('token');
      const ws = (window as any).__workspace;
      if (!ws) {
        err('No workspace loaded. Run showWorkspace() first');
        return;
      }
      
      log('Creating team:', name);
      const resp = await fetch('http://localhost:3001/api/teams', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          color: '#FF6B6B',
          workspaceId: ws.id,
        }),
      });
      const team = await resp.json();
      
      if (!resp.ok) {
        err('Team creation failed:', team);
        return;
      }
      
      success('Team created:', team.id);
      await this.showWorkspace();
    } catch (e) {
      err('Team creation error:', e);
    }
  },

  async createProject(teamId: string, name: string) {
    try {
      const token = localStorage.getItem('token');
      log('Creating project:', name, 'in team:', teamId);
      
      const resp = await fetch('http://localhost:3001/api/projects', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          color: '#4ECDC4',
          teamId,
        }),
      });
      const project = await resp.json();
      
      if (!resp.ok) {
        err('Project creation failed:', project);
        return;
      }
      
      success('Project created:', project.id);
      window.__projectId = project.id;
    } catch (e) {
      err('Project creation error:', e);
    }
  },

  async createTask(projectId: string, name: string) {
    try {
      const token = localStorage.getItem('token');
      log('Creating task:', name, 'in project:', projectId);
      
      const resp = await fetch('http://localhost:3001/api/tasks', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: name,
          projectId,
          description: 'Test task',
          status: 'NEW',
        }),
      });
      const task = await resp.json();
      
      if (!resp.ok) {
        err('Task creation failed:', task);
        return;
      }
      
      success('Task created:', task.id);
      window.__taskId = task.id;
    } catch (e) {
      err('Task creation error:', e);
    }
  },

  async getTasks(projectId: string) {
    try {
      const token = localStorage.getItem('token');
      log('Fetching tasks for project:', projectId);
      
      const resp = await fetch(`http://localhost:3001/api/tasks?projectId=${projectId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const tasks = await resp.json();
      
      if (!resp.ok) {
        err('Failed to fetch tasks:', tasks);
        return;
      }
      
      success('Tasks found:', tasks.length);
      tasks.forEach((t: any) => log(`  - ${t.title} (${t.status})`));
      window.__tasks = tasks;
    } catch (e) {
      err('Tasks fetch error:', e);
    }
  },

  async test() {
    log('=== STARTING COMPREHENSIVE TEST ===');
    
    // Step 1: Login
    await this.loginAndTest('vikas.raiexp@gmail.com', 'DellCompaq@123');
    await new Promise(r => setTimeout(r, 500));
    
    // Step 2: Get workspace
    const ws = (window as any).__workspace;
    if (!ws || !ws.teams.length) {
      err('No teams found');
      return;
    }
    
    const teamId = ws.teams[0].id;
    success(`Using team: ${ws.teams[0].name}`);
    
    // Step 3: Create a new team
    const newTeamName = `Team ${Date.now()}`;
    await this.createTeam(newTeamName);
    
    // Step 4: Create project
    const newProjectName = `Project ${Date.now()}`;
    await this.createProject(teamId, newProjectName);
    
    // Step 5: Create task
    const projectId = (window as any).__projectId;
    const newTaskName = `Task ${Date.now()}`;
    await this.createTask(projectId, newTaskName);
    
    // Step 6: Get tasks
    await this.getTasks(projectId);
    
    log('=== TEST COMPLETE ===');
    success('All operations completed. Check the browser UI for real-time updates.');
  }
};

// Expose to window for testing
(window as any).__debug = debug;

export default debug;
