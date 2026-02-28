export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  workspaceId: string;
}

export interface Workspace {
  id: string;
  name: string;
  logo?: string;
  plan: string;
  teams: Team[];
  users: User[];
}

export interface Team {
  id: string;
  name: string;
  color: string;
  projects: Project[];
}

export interface Project {
  id: string;
  name: string;
  color: string;
  icon?: string;
  teamId: string;
  team?: Team;
}

export type TaskStatus = 'NEW' | 'SCHEDULED' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'COMPLETED' | 'BLOCKED';

export type ViewMode = 'timeline' | 'kanban' | 'table';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  type: string;
  priority: string;
  dueDate?: string;
  estimatedTime?: number;
  scheduledDate?: string;
  projectId: string;
  project?: Pick<Project, 'id' | 'name' | 'color'>;
  responsibleId?: string;
  responsible?: Pick<User, 'id' | 'name' | 'avatar'>;
  reporter?: Pick<User, 'id' | 'name' | 'avatar'>;
  collaborators?: Array<{ user: Pick<User, 'id' | 'name' | 'avatar' | 'email'> }>;
  subtasks: Subtask[];
  attachments: Attachment[];
  comments?: Comment[];
  followers?: Array<{ user: Pick<User, 'id' | 'name' | 'avatar'> }>;
  _count?: { comments: number; followers: number };
  createdAt: string;
  updatedAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  taskId: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface Comment {
  id: string;
  content: string;
  author: Pick<User, 'id' | 'name' | 'avatar'>;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  type: string;
  meetingLink?: string;
  projectId?: string;
  project?: Pick<Project, 'id' | 'name' | 'color'>;
  participants: { user: Pick<User, 'id' | 'name' | 'avatar'> }[];
}

export interface Document {
  id: string;
  title: string;
  content: any;
  projectId: string;
  createdBy: Pick<User, 'id' | 'name' | 'avatar'>;
  updatedAt: string;
}
