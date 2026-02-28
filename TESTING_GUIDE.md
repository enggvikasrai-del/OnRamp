# 🧪 OnRamp Complete Testing Guide

## ✅ Verification Steps

### Step 1: Login
1. Go to http://localhost:5173
2. Enter credentials:
   - Email: `vikas.raiexp@gmail.com`
   - Password: `DellCompaq@123`
3. Click "Sign in"
4. ✅ Should see "My Work" page with Sidebar

---

## 📋 Test 1: Create Team

### What should happen:
1. Look at sidebar on the left (dark navy background)
2. Find "TEAMS" section
3. Click the **"+" button** next to "TEAMS"
4. A modal appears: "Create team"
5. Fill in:
   - Team name: "Design Team"
   - Leave color as is or pick new one
6. Click "Create team"
7. **✅ Modal closes and new team appears in sidebar under TEAMS**

### Expected Result:
- New team shows in sidebar with toggle arrow
- Can expand to see (empty projects)

---

## 📦 Test 2: Create Project

### What should happen:
1. Expand a team in the sidebar by clicking the arrow
2. Look below the team name (you should see existing projects or nothing)
3. Go to TopBar and click **"+ Add new"** button
4. Modal: "New task" appears
5. In the Project dropdown, look for "Create a project" option (if no projects)
   - OR select existing project if available
6. If creating project: fill in project name, click "Create"
7. Now select the project from dropdown
8. Fill task title: "Setup Database"
9. Click "Create task"

### Expected Result:
- **✅ Task appears immediately in the view (Timeline/Kanban/Table)**
- Project becomes visible in sidebar
- Can see task in all 3 views

---

## 📝 Test 3: View Task in Multiple Formats

### Timeline View:
1. In TopBar, find view toggle buttons (Timeline | Table | Kanban)
2. Click **Timeline**
3. See weekly calendar with:
   - Date columns (Mon-Fri)
   - Team member rows
   - **✅ Task blocks showing your created task**

### Kanban View:
1. Click **Kanban** button
2. See board with 5 columns: NEW | SCHEDULED | IN_PROGRESS | UNDER_REVIEW | COMPLETED
3. **✅ Your task appears in the NEW column**

### Table View:
1. Click **Table** button
2. See spreadsheet with rows grouped by status
3. **✅ Your task appears in appropriate status group**

---

## 🎯 Test 4: Drag & Drop - Status Update

### On Kanban:
1. Be in **Kanban** view
2. See your task in "NEW" column
3. **Drag the task card** to "SCHEDULED" column
4. **✅ Task moves to new column**
5. **✅ Status badge changes from "New" to "Scheduled"**
6. Wait 1-2 seconds, then refresh browser (F5)
7. **✅ Task is still in SCHEDULED column** (proving it was saved to DB)

### On Timeline:
1. Go to **Timeline** view
2. Look for "Waiting List" panel on the right side
3. It should show unscheduled tasks
4. **Drag task from Waiting List to a date cell**
5. **✅ Task moves to that date**

---

## 💬 Test 5: Comments & Subtasks

### Add Comment:
1. Click on any task to open **TaskModal**
2. Right panel shows "Comments" section
3. Type a comment: "This is in progress"
4. Click "Send" or press Enter
5. **✅ Comment appears with your avatar and timestamp**

### Add Subtask:
1. In TaskModal, left panel shows "Subtasks"
2. Look for input to add subtask
3. Type: "Review code"
4. Press Enter
5. **✅ Subtask appears with checkbox**
6. Click checkbox
7. **✅ Subtask line gets strikethrough**

---

## 🔄 Test 6: Real-Time Updates (Optional - Browser Sync)

### Setup:
1. Open project page in **2 browser windows** (side-by-side)
2. Keep both logged in to the same project

### Test:
1. In **Browser 1**: Create a new task
2. Wait 1 second
3. **✅ Task appears in Browser 2 WITHOUT refresh**
4. In **Browser 2**: Change task status on Kanban
5. **✅ Status changes in Browser 1 without refresh**

---

## 🐛 If Things Don't Work

### Symptom 1: Task not appearing after creation
**Debug:** 
1. Open browser DevTools (F12)
2. Go to Console tab
3. Run: `__debug.test()`
4. Watch the log output
5. Check for any red errors
6. **Expected:** Should see "✅ Task created: ..."

### Symptom 2: Team not appearing in sidebar
**Debug:**
1. Open DevTools Console
2. Run: `__debug.showWorkspace()`
3. **Expected:** Should log all teams
4. Refresh browser (Ctrl+R)
5. **Expected:** Sidebar updates with new team

### Symptom 3: Drag & drop not working
**Debug:**
1. Try dragging a task on Kanban
2. Check if task card becomes transparent/highlighted during drag
3. If not, there might be a @dnd-kit issue
4. **Try:** Refresh the page and try again

### Symptom 4: Modal doesn't close after creation
**Debug:**
1. Open DevTools Console
2. Check for red errors
3. Look at "Network" tab (might see failed API call)
4. Try creating task/team again
5. Watch for 4xx or 5xx errors

---

## ✨ API Calls to Verify (Console Debugging)

### Get all tasks (backend test):
```javascript
await fetch('http://localhost:3001/api/tasks?projectId=YOUR_PROJECT_ID', {
  headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
}).then(r => r.json()).then(console.log)
```

### Get workspace:
```javascript
await fetch('http://localhost:3001/api/workspaces/me', {
  headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
}).then(r => r.json()).then(console.log)
```

---

## 📊 Full Test Checklist

- [ ] Login works and shows "My Work" page
- [ ] Sidebar shows existing teams
- [ ] Can create new team and see it in sidebar
- [ ] Can create new project
- [ ] Can create new task (Modal opens, project dropdown shows options)
- [ ] Created task appears in Timeline view
- [ ] Created task appears in Kanban view (NEW column)
- [ ] Created task appears in Table view
- [ ] Can drag task between Kanban columns (status changes)
- [ ] Drag-drop changes persist after page refresh
- [ ] Can add comment to task
- [ ] Can add subtask
- [ ] Can toggle subtask complete
- [ ] (Optional) Real-time sync works in 2 browsers

---

## 🎓 Understanding the Architecture

### Data Flow:
```
User creates task
    ↓
React Form (CreateTaskModal)
    ↓
useCreateTask() mutation sends POST /api/tasks
    ↓
Backend validates and saves to PostgreSQL
    ↓
Response includes created task with projectId
    ↓
useMutation.onSuccess invalidates ['tasks', projectId]
    ↓
useTasks(projectId) query re-fetches
    ↓
React updates UI with new task
    ↓
Task appears in Timeline/Kanban/Table
```

### State Management:
- **workspaceStore**: Zustand store holds workspace/teams/projects
- **uiStore**: Holds viewMode, activeTaskId, etc.
- **React Query**: Handles tasks, events, projects queries
- **API calls**: Axios with Bearer token interceptor

---

## 🚀 Performance Notes

- Tasks are fetched per-project (not all at once)
- Query caching on for 60 seconds
- Mutations invalidate relevant queries automatically
- Socket.io ready but not fully integrated in UI yet

---

## 📞 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Cannot find project" on create task | Make sure a project exists in the team |
| Task won't drag | Refresh page, try again |
| Modal stays open after submit | Check DevTools for errors, might be network issue |
| Siblings showing old data | Click another project, come back to refresh |
| Sidebar doesn't update after team create | Refresh page (Ctrl+R) |

---

**Last verified:** Feb 28, 2026
**Status:** MVP Ready for Testing ✅
