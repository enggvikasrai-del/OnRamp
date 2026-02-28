# OnRamp - Stage 3 Environment Setup

## Frontend Environment Variables (.env.local)

```bash
# API Configuration
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=http://localhost:3001

# Google Calendar
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
VITE_GOOGLE_CALENDAR_REDIRECT_URI=http://localhost:5173/auth/google/callback
```

## Backend Environment Variables (.env)

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/onramp

# JWT
JWT_SECRET=your-jwt-secret-key-change-this
JWT_EXPIRATION=900

# Google Calendar API
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3001/auth/google/callback

# Mail (Optional)
MAIL_FROM=noreply@onramp.app
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Redis
REDIS_URL=redis://localhost:6379

# Node Environment
NODE_ENV=development
```

## Running All Services

### 1. Start Docker services
```bash
cd /Users/apple/Documents/OnRamp
docker-compose up -d
```

### 2. Install dependencies (if needed)
```bash
npm install
```

### 3. Start backend
```bash
cd apps/api
npm run dev
# Backend runs on http://localhost:3001
```

### 4. Start frontend (in another terminal)
```bash
cd apps/web
npm run dev
# Frontend runs on http://localhost:5173
```

### 5. Access the application
- **App**: http://localhost:5173
- **API**: http://localhost:3001
- **API Docs (Swagger)**: http://localhost:3001/api/docs

## Features Overview

### ✅ Stage 1 - Core Foundation
- Authentication (JWT, OAuth)
- User & Workspace Management
- Project & Team Management
- Task Management (CRUD)
- Database Schema (Prisma)

### ✅ Stage 2 - UI Components & Views
- Sidebar with navigation
- TopBar with view switcher
- Kanban Board (drag-drop tasks)
- Table View (tasks with filters)
- Timeline View (weekly grid)
- Waiting List (backlog)
- Task Modal (details)
- Create Task Modal

### ✅ Stage 3 - Advanced Features

#### Section 1: Docs & Rich Text
- Tiptap rich text editor
- Doc sidebar with list
- Toolbar (B/I/U/lists/headings)
- Auto-save with debounce

#### Section 2: Events & Meetings
- Create Event modal
- Event Detail modal
- Event blocks in timeline
- Participants multi-select
- Recurring events
- Google Meet link generation

#### Section 3: Real-time Sync
- Socket.io integration
- Task/Event real-time updates
- Project room management
- Live propagation to all clients

#### Section 4: Notifications
- Toast system (auto-dismiss)
- Notification panel
- Mark as read / read status
- Unread badge
- Real-time notification listeners

#### Section 5: Google Calendar
- Google Calendar settings
- OAuth connection ui
- Sync status & history
- Auto-sync on changes

#### Section 6: Edit Statuses
- Drag-reorder statuses
- Color picker for each status
- Add/delete custom statuses
- localStorage persistence

#### Section 7: Personal Calendar
- Weekly grid for My Work
- All assigned tasks
- All assigned events
- Today highlight
- Quick task access

#### Section 8: Environment & Routes
- Complete route setup
- API proxy (5173 → 3001)
- Socket auto-connect
- Error handling & logging

## API Routes

### Auth Module
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/profile` - Get current user

### Workspaces
- `GET /api/workspaces` - List workspaces
- `POST /api/workspaces` - Create workspace
- `PUT /api/workspaces/:id` - Update workspace

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Tasks
- `GET /api/tasks` - List tasks (filtered)
- `POST /api/tasks` - Create task
- `GET /api/tasks/:id` - Get task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/tasks/my-work` - Get user's tasks

### Events
- `GET /api/events` - List events (date range)
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Docs
- `GET /api/docs` - List docs for project
- `POST /api/docs` - Create doc
- `GET /api/docs/:id` - Get doc
- `PUT /api/docs/:id` - Update doc
- `PUT /api/docs/:id/content` - Update doc content
- `DELETE /api/docs/:id` - Delete doc

## Socket Events

### Client → Server
- `join:project { projectId }` - Join project room
- `leave:project { projectId }` - Leave project room
- `task:created { task }` - Broadcast new task
- `task:updated { task }` - Broadcast updated task
- `task:deleted { id, projectId }` - Broadcast deleted task
- `event:created { event }` - Broadcast new event
- `event:updated { event }` - Broadcast updated event
- `event:deleted { id, projectId }` - Broadcast deleted event

### Server → Client
- `task:create { task, projectId }` - New task created
- `task:update { taskId, changes, projectId }` - Task updated
- `task:delete { taskId, projectId }` - Task deleted
- `event:create { event, projectId }` - New event created
- `event:update { eventId, changes, projectId }` - Event updated
- `event:delete { eventId, projectId }` - Event deleted
- `notification:task-assigned { taskTitle, taskId }` - Task assigned to you
- `notification:task-updated { taskTitle, taskId }` - Task you're assigned to updated
- `notification:event-created { eventTitle, eventId }` - Event created
- `notification:event-updated { eventTitle, eventId }` - Event updated
- `notification:comment-added { author, taskTitle, taskId }` - Comment on your task
- `notification:mention { author, message, itemId }` - You were mentioned

## Testing the Application

### 1. Create account & login
- Go to Register page
- Enter email/password
- Submit and verify

### 2. Create workspace
- Click "+ Workspace" in sidebar
- Enter name and description
- Invite team members (optional)

### 3. Create project
- Click "+  Project" in workspace
- Set name, color, description
- Add team members

### 4. Create tasks
- Click "+ Add new → New Task" in TopBar
- Fill in title, description, assignee, due date
- Assign to project
- Submit

### 5. Create events
- Click "+ Add new → New Event" in TopBar
- Fill in title, date, time, participants
- Choose type (Meeting/Webinar/Other)
- Submit

### 6. View tasks
- **Timeline**: Weekly grid, members on Y-axis, tasks/events in cells
- **Table**: Sortable table with filters
- **Kanban**: Drag-drop tasks between status columns

### 7. Real-time sync
- Open project in 2+ browser tabs
- Make changes in one tab
- Other tabs update instantly

### 8. Notifications
- Click bell icon in TopBar
- See notification list with read/unread status
- Mark as read or clear

### 9. Settings
- Click settings icon in TopBar
- View Google Calendar integration
- Connect/disconnect as needed

## Troubleshooting

### API connection issues
- Check backend running: `lsof -i :3001`
- Check database: `docker ps` (should show postgres container)
- Verify .env DATABASE_URL

### Socket.io connection fails
- Check socket initialization in `/apps/web/src/lib/socket.ts`
- Check backend socket gateway
- Browser console for WebSocket errors

### Tasks not saving
- Check API logs: `npm run dev 2>&1 | tail -f`
- Verify project exists before creating task
- Check JWT token expires

### Real-time updates missing
- Ensure socket connected (check browser DevTools Network tab)
- Verify client in correct project room
- Check server gateway event listeners

## Performance Tips

1. Use Timeline view for weekly overview
2. Use Table view for filtering/searching
3. Use Kanban for status-based workflow
4. Suspend notifications when not using app
5. Periodically clear notification list
6. Archive/delete old projects regularly

## Security Notes

- Never commit `.env` files
- Store JWT secrets securely
- Use HTTPS in production
- Enable CORS only for trusted origins
- Validate all user inputs server-side
- Hash passwords (done via bcrypt in backend)
- Rate limit API endpoints
- Use strong JWT expirations

