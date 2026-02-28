# 🧪 Stage 3 Interactive Testing Walkthrough

**Status:** Backend ✅ | Frontend ✅ | Docker ✅  
**Browser URL:** http://localhost:5173

---

## 📋 Step-by-Step Testing Guide

### **STEP 1: Login & Navigate to Project**

1. ✅ **Open http://localhost:5173** in your browser
2. If prompted, **login with your credentials**
3. Select a **Project** from the sidebar
4. Verify you're in the **Project Overview** page

**Expected:** See tasks, projects, team members in main area

---

### **STEP 2: Test Section 1 - Docs Editor** 

**Location:** Project → **Docs** tab

1. Click the **Docs** tab at the top
2. Click **"New Document"** or select existing doc
3. **Verify toolbar appears:**
   - Bold (B), Italic (I), Underline (U) buttons
   - Heading dropdown (H1, H2, H3)
   - Bullet list, ordered list icons
   - Link button (might show as 🔗)
   - Color picker button (might show as 🎨)

4. **Test formatting:**
   - Type some text
   - Select text and click **Bold** → should appear bold
   - Click **Italic** → should appear italic
   - Apply **Heading** → text should enlarge
   - Create **bullet list** → dots should appear

5. **Test auto-save:**
   - Make changes
   - Wait 2 seconds without typing
   - Should see "Saving..." then "Saved" indicator (usually in top bar)
   - Refresh the page (Cmd+R)
   - Changes should persist ✅

**✅ PASS** if formatting works and content saves after refresh

---

### **STEP 3: Test Section 2 - Events & Meetings**

**Location:** Project → **Events** page (or events button in top bar)

1. **Navigate to Events**
   - Look for "Events" button in top navigation or sidebar
   - Click to open Events page

2. **Create Event:**
   - Click **"+ New Event"** or **"Create Event"** button
   - Fill form:
     - Title: "Test Meeting"
     - Start time: Today, 2:00 PM
     - End time: Today, 3:00 PM
     - Meeting type: Select "Virtual" or "In-person"
     - Description: "Testing Stage 3"
   - Click **Save**

3. **Verify event appears:**
   - Should see new event in **timeline view**
   - Event should show in calendar cell for that day
   - Shows meeting type icon (video camera or location pin)

4. **Edit Event:**
   - Click the event to open **Event Detail Modal**
   - Verify all details display:
     - Title, time, description, meeting type
     - Participants list
   - Click **Edit** button
   - Change title to "Updated Test Meeting"
   - Click **Save**
   - Verify title updates in timeline

5. **Delete Event:**
   - Open event detail modal again
   - Click **Delete** button
   - Confirm deletion
   - Event should disappear from timeline ✅

**✅ PASS** if you can create, edit, and delete events

---

### **STEP 4: Test Section 3 - Real-time Sync (Most Important!)**

**Location:** Any page (Project, Tasks, Events)

This is the **critical test** - tests Socket.io and all Stage 3 real-time features.

#### **4A: Open Two Browser Tabs (Same Project)**

1. In **Tab A**: Keep your current project open
2. Right-click project → **Open in New Tab** → move to **Tab B**
3. Both tabs should show **same project**

#### **4B: Test Real-time Task Sync**

**In Tab A:**
1. Click **"+ New Task"** button
2. Fill form:
   - Title: "Real-time test task"
   - Status: "New"
   - Assign to: yourself
3. Click **Save**

**Immediately check Tab B:**
- ✅ **Task should appear instantly** WITHOUT you refreshing! This confirms Socket.io is working!

#### **4C: Test Status Change Sync**

**In Tab B:**
1. Find the "Real-time test task"
2. Click on it to open detail view
3. Change status from "New" to "In Progress"
4. Click **Save**

**Immediately check Tab A:**
- ✅ Status should update instantly in Tab A!

#### **4D: Test Comment Sync**

**In Tab A:**
1. Click on the task again
2. Scroll to **Comments** section
3. Type a comment: "Testing real-time"
4. Click **Post/Add Comment**

**Immediately check Tab B:**
- ✅ Comment should appear instantly WITHOUT refreshing!

#### **4E: Test Title Edit Sync**

**In Tab B:**
1. Edit the task and change title to "Real-time test task - UPDATED"
2. Click **Save**

**Immediately check Tab A:**
- ✅ Title should update instantly!

**✅ PASS** if all changes sync instantly across tabs (proves Socket.io is working!)

---

### **STEP 5: Test Section 4 - Notifications**

**Location:** Top-right corner of app (bell icon)

1. **Create new task and assign to colleague:**
   - Create a task (as in Step 3)
   - Assign it to a team member
   - Click Save

2. **Check Toast Notification:**
   - Look in **top-right corner**
   - Should see green notification message:
     - "✅ Task created" or similar
     - Shows task title
     - Auto-disappears after 4 seconds

3. **Check Notification Panel:**
   - Click **Bell icon** (🔔) in top navigation
   - Panel should slide open showing:
     - "You were assigned to: [Task Name]"
     - Avatar of who assigned it
     - Time like "Just now" or "2 minutes ago"
   - Click notification → should navigate to task

4. **Real-time notification test:**
   - While notification panel is open
   - Have colleague create and assign a task to you (OR open Tab B and do it from there)
   - Panel should update with new notification instantly ✅

**✅ PASS** if toast appears and notification panel updates

---

### **STEP 6: Test Section 5 - Google Calendar Integration**

**Location:** Top-right menu → Settings

1. **Open Settings:**
   - Look for **Settings icon** (⚙️ gear) in top-right corner
   - Click to open **Settings Modal**

2. **Verify Settings Modal:**
   - Should see tabs at top: "Integrations", possibly others
   - **Integrations** tab should be selected by default
   - Should see **Google Calendar** section

3. **Check connection state:**
   - Should show "Not connected" with **"Connect to Google"** button
   - Green checkmark and email if already connected

4. **Test Connect Flow:**
   - Click **"Connect to Google"** button
   - (In production this would redirect to Google OAuth)
   - For now, verify button is clickable

5. **Verify Settings Persistence:**
   - Check browser DevTools (F12) → **Application tab** → **Local Storage**
   - Look for keys starting with `google_calendar_`
   - Verify settings persist after refresh ✅

**✅ PASS** if Settings modal opens and shows Google Calendar section

---

### **STEP 7: Test Section 6 - Edit Statuses Modal**

**Location:** Project page → Settings or top menu

1. **Find Status Management:**
   - Look for **"Edit Statuses"** button (usually in project settings)
   - OR in management menu/toolbar
   - Click to open **Edit Statuses Modal**

2. **Verify default statuses displayed:**
   - See list of statuses with colored dots:
     - ⚫ New (light blue)
     - ⚫ Scheduled (purple)
     - ⚫ In Progress (orange)
     - ⚫ Under Review (yellow)
     - ⚫ Completed (green)
     - ⚫ Blocked (red)

3. **Test drag-reorder:**
   - Drag "Completed" status to position 1 (top)
   - Drag "Blocked" to position 2
   - Visually verify reordering works ✅

4. **Test color picker:**
   - Click color dot next to any status
   - **SketchPicker color palette** should appear
   - Select bright green color
   - Status color should update immediately ✅

5. **Test add status:**
   - Click **"+ Add Status"** button
   - New status field appears
   - Type: "On Hold"
   - Color defaults to gray
   - Click **Save** → Status should be added ✅

6. **Test delete status:**
   - Click **delete button (X)** next to "On Hold"
   - Status removed from list
   - Click **Save** ✅

7. **Verify persistence:**
   - Refresh page (Cmd+R)
   - Statuses should still show custom order
   - Verify in localStorage: `workspace_statuses_[workspaceId]` ✅

**✅ PASS** if drag-reorder, color picker, add/delete, and persistence all work

---

### **STEP 8: Test Section 7 - Personal Calendar for My Work**

**Location:** Left sidebar → **My Work** section

1. **Navigate to My Work:**
   - Click **"My Work"** in left sidebar
   - Should see different view than regular projects

2. **Verify Personal Calendar displayed:**
   - See **7-day week grid** (Sunday → Saturday columns)
   - Week header shows: "Week of Feb 28 - Mar 6" or similar
   - Days show: Sun, Mon, Tue, Wed, Thu, Fri, Sat

3. **Check today highlighting:**
   - Current day should be highlighted in **blue** background
   - Even if no tasks, the cell should show blue for today

4. **View tasks/events per day:**
   - Each day cell shows:
     - Tasks as colored pills (status color)
     - Events with meeting type icon
     - Multiple items per day if applicable

5. **Test week navigation:**
   - Click **"< Previous Week"** button
     - Calendar should shift to prior week
   - Click **"Next Week >"** button
     - Calendar should shift forward
   - Click **"Today"** button
     - Should return to current week with today highlighted ✅

6. **Click to view details:**
   - Click any task in calendar
   - Should open task detail view
   - Click any event
   - Should open event detail ✅

7. **Test with empty weeks:**
   - Navigate to a week with no tasks/events
   - Should show empty cells without errors ✅

**✅ PASS** if calendar displays, navigation works, and tasks/events are clickable

---

### **STEP 9: Test Environment Configuration**

**Location:** Browser DevTools and file system

1. **Check Frontend Environment:**
   - Open DevTools (F12)
   - Go to **Console** tab
   - Type: `window.location.origin` → should show `http://localhost:5173`
   - API calls should go to `http://localhost:3001`
   - WebSocket should connect to `http://localhost:3001/socket.io`

2. **Verify API connectivity:**
   - Open **Network** tab
   - Perform any action (create task, etc.)
   - Should see requests to `http://localhost:3001/api/*`
   - Status should be 200/201 (not 401 or 500)

3. **Verify WebSocket:**
   - Open **Network** → **WS** tab
   - Should see active Socket.io connection
   - Shows connection to `localhost:3001/socket.io`
   - Status: **Connected** ✅

**✅ PASS** if API and WebSocket connections are working

---

## 🎯 Full Integration Test Scenario

**Complete workflow using all Stage 3 features:**

1. ✅ Navigate to project
2. ✅ Create a **document** in Docs tab (Section 1)
3. ✅ Create an **event** in Events section (Section 2)
4. ✅ **Real-time test**: Open in 2 tabs, create task in Tab A, verify instant sync in Tab B (Section 3)
5. ✅ Assign task to colleague, verify **notifications** appear (Section 4)
6. ✅ Open **Settings**, verify Google Calendar section (Section 5)
7. ✅ Open **Edit Statuses** modal, reorder statuses, change colors (Section 6)
8. ✅ Go to **My Work**, verify Personal Calendar displays correctly (Section 7)
9. ✅ Refresh page, verify all data persists (Section 8)

**Result:** All 8 Stage 3 sections working! 🎉

---

## 📊 Performance Checklist

| Action | Expected Time | ✅/❌ |
|--------|---|---|
| Page load | < 2 sec | |
| Create task | < 1 sec | |
| Real-time sync (Tab A→B) | < 500ms | |
| Document save | < 2 sec | |
| Status reorder save | < 1 sec | |
| Event creation | < 1 sec | |
| Calendar load | < 1 sec | |

---

## 🔧 Troubleshooting

### Real-time sync not working?
- Open DevTools → **Network** → **WS** tab
- Should see active Socket.io connection
- Check Console for any errors
- Try refreshing both tabs
- Verify no TypeScript errors in API logs

### Notifications not appearing?
- Check browser permissions for notifications
- Look for toast in top-right (should appear even if dismissed)
- Check Console for notification listener errors

### Calendar showing empty?
- Verify you have tasks/events created
- Check My Work page is loading data
- Refresh page to reload

### API returning 401?
- Token may be expired
- Login again
- Check that API requests include Authorization header

---

## ✅ Completion Checklist

After testing all sections above, mark complete:

- [ ] Section 1: Docs editor ✅
- [ ] Section 2: Events & meetings ✅
- [ ] Section 3: Real-time Socket.io sync ✅
- [ ] Section 4: Notifications ✅
- [ ] Section 5: Google Calendar settings ✅
- [ ] Section 6: Edit Statuses modal ✅
- [ ] Section 7: Personal Calendar ✅
- [ ] Section 8: Environment config ✅
- [ ] Full integration test passes ✅

**All Stage 3 features tested and working! 🎉**
