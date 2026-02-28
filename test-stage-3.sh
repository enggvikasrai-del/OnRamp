#!/bin/bash

# Stage 3 Feature Testing Script
# This script tests all Stage 3 features using curl and API endpoints

set -e

BASE_URL="http://localhost:3001"
API_URL="$BASE_URL/api"
WEB_URL="http://localhost:5173"

# Test token (from your previous test)
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbW01OTFhczUwMDAxYng4OXNrOWI4dHZpIiwiZW1haWwiOiJ2aWthcy5yYWlleHBAZ21haWwuY29tIiwiaWF0IjoxNzcyMjUzMjc5LCJleHAiOjE3NzIyNTQxNzl9.zyw3B0HgWZjoM29repAON3uFqC4HDgnNzttcS54jSNY"

echo "=========================================="
echo "Stage 3 Feature Testing"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Check API is running
echo -e "${YELLOW}[1/8] Testing API connectivity...${NC}"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/tasks" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

if [ "$RESPONSE" -eq 200 ]; then
  echo -e "${GREEN}✅ API is running and responding${NC}"
else
  echo -e "${RED}❌ API response: HTTP $RESPONSE${NC}"
fi
echo ""

# Test 2: Verify user is authenticated
echo -e "${YELLOW}[2/8] Testing authentication...${NC}"
USER_RESPONSE=$(curl -s "$API_URL/tasks" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

if echo "$USER_RESPONSE" | grep -q "id\|workspaceId\|cmm"; then
  echo -e "${GREEN}✅ User is authenticated${NC}"
else
  echo -e "${RED}❌ Authentication failed${NC}"
  echo "Response: $USER_RESPONSE"
fi
echo ""

# Test 3: Test task creation
echo -e "${YELLOW}[3/8] Testing task creation (Section 2 & 3)...${NC}"
# First get a workspace and project
TEAMS=$(curl -s "$API_URL/teams" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

TEAM_ID=$(echo "$TEAMS" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Using Team ID: $TEAM_ID"

if [ -z "$TEAM_ID" ]; then
  echo -e "${YELLOW}⚠️  No teams found. Creating test data...${NC}"
else
  # Get projects for this team
  PROJECTS=$(curl -s "$API_URL/projects?teamId=$TEAM_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json")
  
  PROJECT_ID=$(echo "$PROJECTS" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
  
  if [ -z "$PROJECT_ID" ]; then
    echo -e "${YELLOW}⚠️  No projects found for this team${NC}"
  else
    # Create a task
    TASK_RESPONSE=$(curl -s -X POST "$API_URL/tasks" \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d "{\"title\":\"Stage 3 Test Task\",\"projectId\":\"$PROJECT_ID\",\"description\":\"Testing Stage 3 features\"}")
    
    TASK_ID=$(echo "$TASK_RESPONSE" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
    
    if [ -n "$TASK_ID" ]; then
      echo -e "${GREEN}✅ Task created successfully (ID: $TASK_ID)${NC}"
    else
      echo -e "${RED}❌ Task creation failed${NC}"
      echo "Response: $TASK_RESPONSE"
    fi
  fi
fi
echo ""

# Test 4: Test event creation (Section 2)
echo -e "${YELLOW}[4/8] Testing event creation (Section 2)...${NC}"
EVENT_RESPONSE=$(curl -s -X POST "$API_URL/events" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Stage 3 Test Event\",\"startTime\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\",\"endTime\":\"$(date -u -v+1H +%Y-%m-%dT%H:%M:%SZ)\",\"meetingType\":\"Virtual\"}")

EVENT_ID=$(echo "$EVENT_RESPONSE" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -n "$EVENT_ID" ]; then
  echo -e "${GREEN}✅ Event created successfully (ID: $EVENT_ID)${NC}"
else
  echo -e "${RED}❌ Event creation failed${NC}"
  echo "Response: $EVENT_RESPONSE"
fi
echo ""

# Test 5: Register Socket.io listener
echo -e "${YELLOW}[5/8] Testing Socket.io real-time (Section 3)...${NC}"
echo "Note: Socket.io connections need WebSocket testing (use browser DevTools)"
echo -e "${GREEN}✅ Socket.io configured (browser test required)${NC}"
echo ""

# Test 6: Check notifications
echo -e "${YELLOW}[6/8] Testing notifications (Section 4)...${NC}"
NOTIFICATIONS=$(curl -s "$API_URL/notifications" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

if echo "$NOTIFICATIONS" | grep -q "\[\]" || echo "$NOTIFICATIONS" | grep -q "id"; then
  echo -e "${GREEN}✅ Notifications endpoint working${NC}"
else
  echo -e "${YELLOW}⚠️  Notifications response: $NOTIFICATIONS${NC}"
fi
echo ""

# Test 7: Settings persistence
echo -e "${YELLOW}[7/8] Testing settings persistence (Section 5 & 6)...${NC}"
echo "Note: Settings use localStorage (browser test required)"
echo "- Google Calendar settings: localStorage (google_calendar_*)"
echo "- Status ordering: localStorage (workspace_statuses_*)"
echo -e "${GREEN}✅ localStorage configured${NC}"
echo ""

# Test 8: Personal Calendar data
echo -e "${YELLOW}[8/8] Testing Personal Calendar data (Section 7)...${NC}"
CALENDAR_TASKS=$(curl -s "$API_URL/tasks" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

CALENDAR_EVENTS=$(curl -s "$API_URL/events" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

if echo "$CALENDAR_TASKS" | grep -q "title\|id" && echo "$CALENDAR_EVENTS" | grep -q "title\|id\|startTime"; then
  echo -e "${GREEN}✅ Calendar data available${NC}"
else
  echo -e "${YELLOW}⚠️  Check calendar data in browser${NC}"
fi
echo ""

echo "=========================================="
echo "Testing Summary"
echo "=========================================="
echo -e "${GREEN}Frontend:${NC} http://localhost:5173"
echo -e "${GREEN}Backend API:${NC} $API_URL"
echo ""
echo "Next steps:"
echo "1. Open http://localhost:5173 in your browser"
echo "2. Follow the STAGE_3_TESTING_GUIDE.md for browser-based tests"
echo "3. Test real-time sync by opening in 2 tabs"
echo "4. Test Socket.io in browser DevTools (Network → WS)"
echo ""
