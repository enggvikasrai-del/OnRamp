# OnRamp — Master Build Prompt
> Copy-paste this prompt (or any phase prompt below) directly into your AI coding assistant (Cursor, Copilot, Claude, etc.) to start building.

---

## 🧠 FULL MASTER PROMPT
*Use this once at the start of a new session to give the AI full context.*

```
You are building "OnRamp" — a full-stack Work OS / project management platform.
It is a monorepo with two apps: apps/api (NestJS backend) and apps/web (React frontend).

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PRODUCT DESCRIPTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OnRamp is a centralized hub for teams to plan, track, and collaborate on projects.
It combines task management, scheduling, documents, and team workload into one fluid interface.

Core features:
- Multi-View Workspace: Timeline (calendar), Kanban board, Table view — switchable per project
- Smart Task System: tasks with subtasks, attachments, status tags, due dates, assignees, time estimates
- Waiting List: unscheduled task backlog panel — drag tasks onto the timeline to schedule
- Docs & Notes: rich-text collaborative documents tied to projects and teams
- Team & Workload: see hours per person per day; group by responsible; filter by member
- Events & Calendar: create meetings with Google Meet integration, linked to projects

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TECH STACK
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Frontend:
- React 18 + TypeScript
- Tailwind CSS
- Zustand (state management)
- @dnd-kit/core + @dnd-kit/sortable (drag and drop)
- @tanstack/react-query (data fetching & caching)
- dayjs (dates)
- react-router-dom v6
- socket.io-client (real-time)
- axios (HTTP client)
- lucide-react (icons)

Backend:
- NestJS (Node.js framework)
- PostgreSQL (primary database)
- Prisma ORM
- Redis (caching & sessions)
- Socket.io (real-time WebSocket gateway)
- JWT authentication + Passport.js
- Google OAuth 2.0
- Bull (job queues for notifications)
- Multer + AWS S3 (file uploads)

Infra:
- Docker + Docker Compose
- GitHub Actions CI/CD
- Turborepo (monorepo)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DATABASE SCHEMA (Prisma)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Models:
- Workspace: id, name, logo, plan, createdAt
- User: id, email, name, avatar, password, googleId, role, workspaceId
- Team: id, name, color, workspaceId
- Project: id, name, color, icon, teamId, workspaceId
- Task: id, title, description, status (NEW|SCHEDULED|IN_PROGRESS|UNDER_REVIEW|COMPLETED|BLOCKED),
        type, priority, dueDate, estimatedTime (minutes), scheduledDate,
        projectId, responsibleId, reporterId, isRecurring, recurringRule
- Subtask: id, title, completed, taskId
- Attachment: id, name, url, type, size, taskId
- TaskFollower: userId, taskId (composite PK)
- Comment: id, content, taskId, authorId, createdAt
- Event: id, title, description, startTime, endTime, type, meetingLink,
         projectId, workspaceId, isRecurring, recurringRule
- EventParticipant: userId, eventId (composite PK)
- Document: id, title, content (JSON), projectId, createdById, createdAt, updatedAt

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
API ENDPOINTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Auth:
  POST   /api/auth/register
  POST   /api/auth/login
  POST   /api/auth/refresh
  GET    /api/auth/google
  GET    /api/auth/google/callback

Workspaces:
  GET    /api/workspaces/me
  PUT    /api/workspaces/:id
  POST   /api/workspaces/:id/invite
  GET    /api/workspaces/:id/members

Teams:
  GET    /api/teams
  POST   /api/teams
  PUT    /api/teams/:id
  DELETE /api/teams/:id

Projects:
  GET    /api/projects
  POST   /api/projects
  GET    /api/projects/:id
  PUT    /api/projects/:id
  DELETE /api/projects/:id

Tasks:
  GET    /api/tasks?projectId=x
  GET    /api/tasks/my-work
  GET    /api/tasks/:id
  POST   /api/tasks
  PUT    /api/tasks/:id
  DELETE /api/tasks/:id
  POST   /api/tasks/:id/subtasks
  PUT    /api/tasks/:id/subtasks/:subtaskId  (toggle complete)
  POST   /api/tasks/:id/follow
  GET    /api/tasks/:id/comments
  POST   /api/tasks/:id/comments

Events:
  GET    /api/events?from=&to=
  POST   /api/events
  PUT    /api/events/:id
  DELETE /api/events/:id

Docs:
  GET    /api/docs?projectId=x
  GET    /api/docs/:id
  POST   /api/docs
  PUT    /api/docs/:id/content
  DELETE /api/docs/:id

Users:
  GET    /api/users/me
  PUT    /api/users/me

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FOLDER STRUCTURE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OnRamp/
├── apps/
│   ├── api/
│   │   ├── prisma/schema.prisma
│   │   └── src/
│   │       ├── main.ts
│   │       ├── app.module.ts
│   │       ├── prisma/           (PrismaService, PrismaModule)
│   │       ├── common/
│   │       │   ├── guards/       (JwtAuthGuard)
│   │       │   ├── decorators/   (CurrentUser)
│   │       │   └── filters/      (AllExceptionsFilter)
│   │       └── modules/
│   │           ├── auth/         (controller, service, module, dto/, strategies/)
│   │           ├── workspaces/
│   │           ├── teams/
│   │           ├── projects/
│   │           ├── tasks/        (+ tasks.gateway.ts for Socket.io)
│   │           ├── events/
│   │           ├── docs/
│   │           └── users/
│   └── web/
│       └── src/
│           ├── App.tsx
│           ├── main.tsx
│           ├── index.css
│           ├── types/index.ts
│           ├── lib/
│           │   ├── api.ts        (axios instance with auth interceptors)
│           │   ├── socket.ts     (socket.io client)
│           │   └── utils.ts      (cn, formatDate, STATUS_COLORS, etc.)
│           ├── stores/
│           │   ├── authStore.ts  (token, user, setAuth, logout)
│           │   ├── uiStore.ts    (viewMode, sidebarCollapsed, waitingListOpen, activeTaskId)
│           │   └── workspaceStore.ts
│           ├── hooks/
│           │   ├── useTasks.ts
│           │   ├── useProjects.ts
│           │   ├── useWorkspace.ts
│           │   └── useEvents.ts
│           ├── components/
│           │   ├── layout/       (AppShell, Sidebar, TopBar)
│           │   ├── tasks/        (TaskCard, TableView)
│           │   ├── kanban/       (KanbanBoard)
│           │   ├── timeline/     (TimelineView)
│           │   ├── waitinglist/  (WaitingList)
│           │   ├── docs/         (DocEditor)
│           │   ├── events/       (EventModal)
│           │   └── modals/       (TaskModal, CreateTaskModal)
│           └── pages/
│               ├── LoginPage.tsx
│               ├── RegisterPage.tsx
│               ├── ProjectPage.tsx
│               ├── MyWorkPage.tsx
│               └── AuthCallbackPage.tsx
├── docker-compose.yml
├── turbo.json
└── .env.example

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
KEY UX RULES TO FOLLOW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. LEFT SIDEBAR: dark navy background. Shows Workspace logo → My Work → Teams (collapsible)
   → Projects nested under teams. Collapses to icon-only mode. Active project highlighted.

2. TOP BAR: "+ Add new" button, date navigation (Today + arrows, only on Timeline),
   view toggle (Timeline | Table | Kanban), member avatars, Backlog/WaitingList toggle, bell icon.

3. TIMELINE VIEW: weekly calendar grid, rows = team members, columns = days.
   Task blocks colored by project color. Shows total hours per person per day.
   Today column highlighted. Tasks draggable from WaitingList onto a day cell.

4. KANBAN BOARD: 5 columns — New, Scheduled, In Progress, Under Review, Completed.
   Each column has count badge, scrollable card list, drop zone at bottom.
   Cards show: project color dot, title, status badge, assignee avatar, due date, comment/attachment counts.
   Drag cards across columns with @dnd-kit.

5. TABLE VIEW: spreadsheet rows grouped by status. Columns: checkbox, Task, Status, Type,
   Due Date, Est. Time, Responsible. Collapsible groups with count. Inline "+ Add task" at bottom of each group.

6. WAITING LIST PANEL: slides in from the right (w-72). Shows unscheduled tasks as cards.
   Each card: assignee avatar, title, project tag, status badge, est. time, due date.
   Toggle open/close via TopBar button.

7. TASK MODAL: full overlay, two-panel layout.
   LEFT: status buttons, metadata fields (type/priority/due/responsible/reporter), subtask checklist, description, file attachments.
   RIGHT: activity stream (comments) with message input at bottom.

8. STATUS COLORS: NEW=gray, SCHEDULED=blue, IN_PROGRESS=yellow, UNDER_REVIEW=purple, COMPLETED=green, BLOCKED=red.

9. PROJECT COLORS: each project has a hex color used consistently across all views.

10. MY WORK MODE: same views but filtered to tasks assigned to the current logged-in user.
```

---

## 📦 PHASE PROMPTS
*Use these one at a time, in order, for focused step-by-step building.*

---

### PHASE 1 — Foundation (Weeks 1–2)

```
We are building OnRamp, a full-stack project management Work OS.
Monorepo: apps/api (NestJS) and apps/web (React + TypeScript + Vite + Tailwind).

PHASE 1 GOAL: Set up the foundation.

Tasks to complete:
1. Initialize the monorepo with Turborepo. Create apps/api and apps/web.
2. Set up apps/api:
   - NestJS project with @nestjs/config, @nestjs/jwt, @nestjs/passport
   - Prisma with PostgreSQL. Write schema.prisma with these models:
     Workspace, User, Team, Project, Task (status enum: NEW|SCHEDULED|IN_PROGRESS|UNDER_REVIEW|COMPLETED|BLOCKED),
     Subtask, Attachment, TaskFollower, Comment, Event, EventParticipant, Document
   - Global PrismaModule and PrismaService (onModuleInit connect, onModuleDestroy disconnect)
   - JWT Auth module: POST /api/auth/register (creates workspace + user), POST /api/auth/login,
     POST /api/auth/refresh, GET /api/auth/google + callback
   - JwtAuthGuard, CurrentUser decorator, AllExceptionsFilter
   - main.ts: global prefix 'api', CORS for localhost:5173, ValidationPipe
3. Set up apps/web:
   - Vite + React 18 + TypeScript
   - Tailwind CSS with custom colors: brand-500=#1A6CF8, navy-900=#0D1B2A
   - React Router v6 with /login, /register, /auth/callback, / (protected, AppShell layout)
   - Zustand authStore: { token, user, setAuth, logout } with localStorage persistence
   - Axios instance at src/lib/api.ts with Bearer token interceptor and 401 redirect
   - LoginPage and RegisterPage with clean card layout, form validation, error display
   - AppShell layout with Sidebar (dark navy, shows workspace teams + projects) and <Outlet/>
   - useWorkspace hook that calls GET /api/workspaces/me and stores result in workspaceStore

Use these exact dependencies:
Backend: @nestjs/common, @nestjs/jwt, @nestjs/passport, @prisma/client, passport-jwt,
         passport-google-oauth20, bcryptjs, class-validator, class-transformer
Frontend: react, react-dom, react-router-dom, @tanstack/react-query, zustand, axios,
          dayjs, lucide-react, clsx, tailwind-merge

After each file, confirm what was created.
Do not skip any file. Start with the monorepo root package.json and turbo.json.
```

---

### PHASE 2 — Task Engine (Weeks 3–4)

```
We are building OnRamp. Phase 1 (auth + workspace setup) is done.
Now build Phase 2: the full Task system.

CONTEXT:
- Backend: NestJS at apps/api, Prisma + PostgreSQL
- Frontend: React + TypeScript + Tailwind at apps/web
- Auth is working. JwtAuthGuard protects all new routes.

PHASE 2 TASKS:

Backend (apps/api/src/modules/tasks/):
1. TasksModule, TasksController, TasksService with these endpoints:
   - GET  /api/tasks?projectId=x       → find all tasks for a project (include project, responsible, subtasks, attachments, _count comments/followers)
   - GET  /api/tasks/my-work           → tasks where responsibleId = current user
   - GET  /api/tasks/:id               → single task with full relations (subtasks, attachments, followers, comments with authors)
   - POST /api/tasks                   → create task (dto: title, projectId, description?, status?, type?, priority?, dueDate?, estimatedTime?, responsibleId?, scheduledDate?)
   - PUT  /api/tasks/:id               → update task (PartialType of create dto)
   - DELETE /api/tasks/:id             → delete task
   - POST /api/tasks/:id/subtasks      → add subtask (body: title)
   - PUT  /api/tasks/:id/subtasks/:subtaskId → toggle subtask completed
   - POST /api/tasks/:id/follow        → toggle follow/unfollow
   - GET  /api/tasks/:id/comments      → get comments ordered by createdAt asc
   - POST /api/tasks/:id/comments      → add comment (body: content)
2. TasksGateway (Socket.io): broadcastTaskUpdate, broadcastTaskCreate, handle 'join:project' event

Frontend (apps/web/src/):
3. TypeScript interfaces in types/index.ts:
   Task, Subtask, Attachment, Comment, User, Project, Team, Workspace, Event, Document
   TaskStatus = 'NEW' | 'SCHEDULED' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'COMPLETED' | 'BLOCKED'
4. React Query hooks in hooks/useTasks.ts:
   useTasks(projectId), useMyWork(), useTask(id), useCreateTask(), useUpdateTask(), useDeleteTask()
5. utils in lib/utils.ts:
   cn() (clsx + tailwind-merge), formatDate(date), formatTime(minutes),
   STATUS_LABELS record, STATUS_COLORS record (Tailwind classes)
6. TaskCard component (apps/web/src/components/tasks/TaskCard.tsx):
   - Uses @dnd-kit useSortable
   - Shows: project color dot + name, title, status badge, assignee avatar (initials), due date, comment count, attachment count, time estimate
7. TaskModal component (apps/web/src/components/modals/TaskModal.tsx):
   - Full overlay, two-panel layout (left: fields, right: activity)
   - Left panel: status pill buttons (all 6), metadata grid (type/priority/dueDate/responsible/reporter),
     subtask checklist with toggle, description text, file attachments list
   - Right panel: scrollable comment list, message input + Send button at bottom
   - Opens when uiStore.activeTaskId is set, closes on X or backdrop click
8. CreateTaskModal (apps/web/src/components/modals/CreateTaskModal.tsx):
   - Form: title (required), project select, type select, due date, estimatedTime (minutes), description textarea
   - On submit: calls useCreateTask(), closes modal
9. uiStore.ts (Zustand):
   { viewMode: 'timeline'|'kanban'|'table', sidebarCollapsed: boolean,
     waitingListOpen: boolean, activeTaskId: string|null, currentDate: Date,
     setViewMode, toggleSidebar, toggleWaitingList, setActiveTaskId, setCurrentDate }

All components should use Tailwind only. No CSS files except index.css.
```

---

### PHASE 3 — Views: Timeline, Kanban, Table + Waiting List (Weeks 5–6)

```
We are building OnRamp. Phases 1 and 2 are complete (auth, workspace, full task CRUD, TaskModal).
Now build Phase 3: the 3 core views and the Waiting List panel.

CONTEXT:
- uiStore has: viewMode ('timeline'|'kanban'|'table'), waitingListOpen, currentDate
- Tasks come from useTasks(projectId) React Query hook
- Task cards use @dnd-kit for drag and drop

BUILD THESE COMPONENTS:

1. TopBar (apps/web/src/components/layout/TopBar.tsx):
   Props: onAddNew: () => void, title?: string
   - Left: blue "+ Add new" button
   - Center-left: date nav (Today button + left/right arrows + "Month Year" label) — only show when viewMode === 'timeline'
   - Right: view toggle group (Timeline | Table | Kanban) with active highlight
   - Far right: member avatars (up to 4, show initials), "Backlog" toggle button (opens WaitingList), bell icon with red dot

2. TimelineView (apps/web/src/components/timeline/TimelineView.tsx):
   Props: tasks: Task[], events: Event[], onTaskClick: (id: string) => void
   - Renders a weekly calendar table. Monday–Friday columns. Rows = workspace members.
   - Header row: member column (w-36), then 5 day columns with date + day name. Today highlighted in brand-blue.
   - Each cell: shows total estimated hours at top, then task blocks stacked vertically.
   - Task block: colored bg (project.color), white text, shows title (truncated) + estimated time. Clickable.
   - Member cell: avatar circle (initials) + name.
   - Use currentDate from uiStore to calculate which week to show.

3. KanbanBoard (apps/web/src/components/kanban/KanbanBoard.tsx):
   Props: tasks: Task[]
   - 5 columns: NEW, SCHEDULED, IN_PROGRESS, UNDER_REVIEW, COMPLETED
   - Each column: colored top border, header with label + count badge + plus icon
   - Cards rendered with TaskCard component, wrapped in @dnd-kit SortableContext
   - On drag end: call useUpdateTask() to change task.status to the target column id
   - Drop zone div at bottom of each column as the droppable target
   - Horizontal scroll if columns overflow

4. TableView (apps/web/src/components/tasks/TableView.tsx):
   Props: tasks: Task[]
   - Table with columns: checkbox, Task title, Status badge, Type, Due date, Est. time, Responsible
   - Tasks grouped by status. Each group: collapsible row with chevron + label + count.
   - Task rows: click opens TaskModal (setActiveTaskId). Project color dot before title.
   - "+ Add task" inline link at bottom of each group.
   - Show groups in order: IN_PROGRESS, NEW, SCHEDULED, UNDER_REVIEW, COMPLETED

5. WaitingList (apps/web/src/components/waitinglist/WaitingList.tsx):
   - Fixed right panel, w-72, slides in when waitingListOpen = true
   - Shows tasks where scheduledDate is null AND status !== 'COMPLETED'
   - Each card: assignee avatar + name, title, project color dot + name, status badge, est. time, due date
   - Header: "Waiting list" + count badge + plus icon + search icon + X close button
   - When closed (waitingListOpen = false): render null

6. ProjectPage (apps/web/src/pages/ProjectPage.tsx):
   - Gets projectId from useParams()
   - Fetches tasks with useTasks(projectId)
   - Renders: <TopBar onAddNew={() => setShowCreate(true)} />
   - Below that: <div className="flex flex-1 overflow-hidden">
       Left: the active view (TimelineView | KanbanBoard | TableView) based on viewMode
       Right: <WaitingList /> (renders itself based on waitingListOpen)
     </div>
   - When showCreate: render <CreateTaskModal defaultProjectId={projectId} onClose={...} />
   - When activeTaskId: render <TaskModal />

Make sure drag-and-drop imports use @dnd-kit/core and @dnd-kit/sortable.
All styling: Tailwind only. No inline style except project color backgrounds.
```

---

### PHASE 4 — Docs, Events & Real-time (Weeks 7–8)

```
We are building OnRamp. Phases 1–3 are complete.
Now build Phase 4: Documents editor, Events system, and real-time Socket.io.

BUILD THESE:

Backend:
1. DocsModule (apps/api/src/modules/docs/):
   - GET  /api/docs?projectId=x  → list docs for project (include createdBy user)
   - GET  /api/docs/:id          → single doc with full content
   - POST /api/docs              → create doc { title, projectId } with empty JSON content
   - PUT  /api/docs/:id/content  → update content field (body: { content: any })
   - DELETE /api/docs/:id

2. EventsModule (apps/api/src/modules/events/):
   - GET    /api/events?from=&to=  → events in date range for workspace (include project, participants)
   - POST   /api/events            → create { title, startTime, endTime, type, description?, projectId?, participantIds? }
   - PUT    /api/events/:id
   - DELETE /api/events/:id

3. Socket.io real-time in TasksGateway:
   - On 'join:project': client joins room `project:{projectId}`
   - broadcastTaskUpdate(task): emit 'task:updated' to room
   - broadcastTaskCreate(task): emit 'task:created' to room
   - Call these from TasksService after create/update

Frontend:
4. useEvents hook (hooks/useEvents.ts):
   useEvents(from?, to?), useCreateEvent(), useUpdateEvent(), useDeleteEvent()

5. EventModal (apps/web/src/components/events/EventModal.tsx):
   Form fields: Title, Start datetime, End datetime, Type (Meeting & Interview | Webinar | Other),
   Description textarea, Participants (multi-select from workspace members)
   Shows: "Link will be generated automatically" placeholder for Google Meet link
   Buttons: Cancel, Create event (blue)

6. DocEditor (apps/web/src/components/docs/DocEditor.tsx):
   - Left sidebar: list of project documents (title + last edited)
   - Right: selected doc editor area
   - Use a simple contenteditable div or textarea for now (Tiptap can be added later)
   - Auto-save on change with 1s debounce: call PUT /api/docs/:id/content
   - Show "Last edited today" timestamp in top-right

7. Socket.io client setup (lib/socket.ts):
   - getSocket(): creates io('/', { auth: { token } }) singleton
   - joinProject(projectId): emits 'join:project'
   - In ProjectPage: on mount call joinProject(projectId)
   - Listen to 'task:updated' and 'task:created': call queryClient.invalidateQueries(['tasks', projectId])

8. MyWorkPage (apps/web/src/pages/MyWorkPage.tsx):
   - Uses useMyWork() to get tasks assigned to current user
   - Shows TopBar with title="My Work"
   - Renders TableView or KanbanBoard based on viewMode (no Timeline for My Work)
   - Same TaskModal overlay when activeTaskId is set
```

---

### PHASE 5 — Polish, Testing & Launch (Weeks 9–10)

```
We are building OnRamp. All features are built. Now polish and launch.

TASKS:

Security hardening (apps/api):
1. Add rate limiting: npm install @nestjs/throttler. Apply ThrottlerModule globally, 100 req/min per IP.
2. Add Helmet: npm install @nestjs/helmet. Apply globally in main.ts.
3. Ensure all mutation endpoints have JwtAuthGuard.
4. Add file upload validation in any upload endpoint: only allow image/*, application/pdf, max 10MB.

Performance (apps/web):
5. Wrap TimelineView and KanbanBoard in React.memo.
6. Memoize expensive derived data (tasks grouped by status) with useMemo in TableView and KanbanBoard.
7. Add loading skeletons: show skeleton cards in KanbanBoard while tasks are loading.
8. Add error boundary around ProjectPage that shows a friendly error UI.

Tests (apps/api):
9. Write Jest unit tests for TasksService:
   - findAll returns tasks filtered by projectId
   - create adds reporterId from current user
   - update changes status correctly
   - toggleSubtask flips completed boolean
10. Write e2e test for auth flow: register → login → get /users/me → verify user returned.

DevOps:
11. GitHub Actions workflow (.github/workflows/ci.yml):
    - On push to main: install → lint → test → build
    - Use postgres:16 service container for tests
12. Add health check endpoint: GET /api/health → { status: 'ok', timestamp: Date }
13. Add Sentry error tracking: npm install @sentry/node. Init in main.ts with DSN from env.
14. Add pino logger: npm install nestjs-pino. Replace default NestJS logger.

Accessibility:
15. Ensure all interactive elements have aria-labels. Add role="dialog" to modals.
    Add keyboard navigation: Escape closes modals, Enter submits forms.

Final check — verify these all work end-to-end:
- Register → creates workspace and user → redirects to /my-work
- Create a team + project → appears in sidebar
- Create a task in a project → appears in Table, Kanban, and Timeline views
- Drag task on Kanban → status updates
- Open task → edit status, add subtask, add comment → changes persist
- Create event → appears on timeline
- Open Waiting List → shows unscheduled tasks
- Toggle views (Timeline / Table / Kanban) → all render correctly
```

---

## 🔧 FIX PROMPTS
*Use these when something is broken.*

---

### Fix: Drag and Drop not working

```
In OnRamp's KanbanBoard, drag and drop between columns is broken.
We use @dnd-kit/core and @dnd-kit/sortable.

The board has 5 column divs with ids: 'NEW', 'SCHEDULED', 'IN_PROGRESS', 'UNDER_REVIEW', 'COMPLETED'.
Each column contains a SortableContext with task cards (useSortable({ id: task.id })).

Fix the DndContext so that:
1. Dragging a TaskCard and dropping it on a column (by column id) calls:
   updateTask.mutate({ id: draggedTaskId, status: targetColumnId })
2. The PointerSensor has activationConstraint: { distance: 5 } to prevent accidental drags.
3. The dragged card shows opacity-50 while dragging (isDragging from useSortable).
4. Each column has a droppable area that accepts cards dropped onto it.

Show the complete fixed KanbanBoard.tsx.
```

---

### Fix: Timeline not showing tasks

```
In OnRamp's TimelineView, tasks are not appearing on the correct day cells.

The issue: tasks have both scheduledDate and dueDate fields.
The timeline should show a task on the day matching scheduledDate (preferred) or dueDate as fallback.
Tasks should appear in the row of their responsible user (task.responsibleId === member.id).

Current date range: show Monday–Friday of the week containing currentDate from uiStore.
Use dayjs to calculate weekStart = dayjs(currentDate).startOf('week').add(1, 'day').

Fix the tasksForUserDay function to correctly match tasks to user+day combinations.
Also fix the day header to show format "10 Tue" (day number + short day name).
Show the complete fixed TimelineView.tsx.
```

---

### Fix: Auth token not persisting on refresh

```
In OnRamp, when the user refreshes the browser, they get logged out.

The authStore uses Zustand with persist middleware storing to localStorage key 'onramp-auth'.
But the axios interceptor reads the token at import time, not at request time.

Fix src/lib/api.ts so the interceptor always reads the latest token from the store at request time:
  const token = useAuthStore.getState().token;  // call getState() inside interceptor, not outside

Also fix AppShell.tsx: on mount, if token exists in store but user is null, call GET /api/users/me
to rehydrate the user object and call setUser(data).

Show the fixed api.ts and AppShell.tsx.
```

---

### Fix: Sidebar not showing projects

```
In OnRamp's Sidebar, the projects list under each team is not rendering.

The workspace data comes from useWorkspace() which calls GET /api/workspaces/me.
The response shape is: { id, name, teams: [ { id, name, color, projects: [ { id, name, color } ] } ] }

Fix the Sidebar to:
1. Show teams as collapsible sections (default expanded).
2. Show projects nested under each team as clickable links: /project/:projectId
3. Show a colored dot (project.color) before each project name.
4. Highlight the active project (compare to useParams projectId).
5. Handle the case where workspace is null (show loading skeleton).

Show the complete fixed Sidebar.tsx.
```

---

### Fix: TaskModal not loading task data

```
In OnRamp's TaskModal, it opens but shows a loading spinner forever.

The modal reads activeTaskId from uiStore, then calls useTask(activeTaskId).
useTask calls GET /api/tasks/:id.

Debug checklist:
1. Verify the JwtAuthGuard is applied to GET /api/tasks/:id in TasksController.
2. Verify useTask has enabled: !!id (not enabled when id is empty string or null).
3. Verify the API returns the task with all relations: subtasks, attachments, comments with authors, followers.
4. Verify the TasksService findOne query includes all nested relations.

Show fixes for: tasks.controller.ts, tasks.service.ts (findOne method), and hooks/useTasks.ts (useTask hook).
```

---

### Fix: WaitingList panel not toggling

```
In OnRamp, clicking the "Backlog" button in TopBar does not open the WaitingList panel.

The toggle is in uiStore: toggleWaitingList() flips waitingListOpen boolean.
WaitingList renders null when waitingListOpen is false.

Check and fix:
1. TopBar.tsx: the Backlog button calls useUIStore().toggleWaitingList on click.
2. WaitingList.tsx: reads waitingListOpen from useUIStore(), returns null if false.
3. ProjectPage.tsx: renders <WaitingList /> inside the flex container AFTER the main view div,
   so it appears on the right side without pushing the main content.

The layout in ProjectPage should be:
  <div className="flex flex-1 overflow-hidden">
    <div className="flex-1 overflow-hidden"> {/* main view */}
      {viewMode === 'timeline' && <TimelineView ... />}
      {viewMode === 'kanban' && <KanbanBoard ... />}
      {viewMode === 'table' && <TableView ... />}
    </div>
    <WaitingList />   {/* right panel, conditionally renders itself */}
  </div>

Show the fixed TopBar.tsx, WaitingList.tsx, and ProjectPage.tsx.
```

---

## 🚀 QUICK START PROMPT
*Use this to get running fast from scratch.*

```
Set up and run the OnRamp project for the first time.

The project is a monorepo at ./OnRamp with:
- apps/api: NestJS backend
- apps/web: React + Vite frontend
- docker-compose.yml with postgres and redis services

Run these steps:
1. cp .env.example .env
   Then set these minimum values in .env:
   DATABASE_URL=postgresql://postgres:password@localhost:5432/onramp
   REDIS_URL=redis://localhost:6379
   JWT_SECRET=dev-secret-change-in-production
   JWT_REFRESH_SECRET=dev-refresh-secret
   CLIENT_URL=http://localhost:5173
   PORT=3001

2. Start databases:
   docker-compose up postgres redis -d

3. Install all dependencies:
   npm install

4. Generate Prisma client and run migrations:
   cd apps/api && npx prisma generate && npx prisma migrate dev --name init && cd ../..

5. Start both dev servers:
   npm run dev

6. Open http://localhost:5173
   Register a new account → it creates a workspace automatically.
   You should see the sidebar with your workspace name.
   Create a team, then a project, then add tasks.

If you get errors, check:
- PostgreSQL is running on port 5432 (docker ps)
- .env file is in the OnRamp root directory
- All node_modules are installed (ls apps/api/node_modules and ls apps/web/node_modules)
```
