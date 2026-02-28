# TODO: Implement Team Collaborators Feature

## Plan
1. Update Prisma schema to add collaborators relation to Task
2. Update backend tasks.service.ts to manage collaborators
3. Update backend tasks.controller.ts to add collaborator endpoints
4. Update frontend types/index.ts with collaborators
5. Update frontend TaskModal.tsx with collaborators UI

## Status: Completed

### Steps:
- [x] Update Prisma schema - add TaskCollaborator model
- [x] Update User model - add taskCollaborators relation
- [x] Run Prisma migration (generate)
- [x] Update tasks.service.ts - add collaborator methods
- [x] Update tasks.controller.ts - add collaborator endpoints
- [x] Update types/index.ts - add collaborators to Task type
- [x] Update TaskModal.tsx - add collaborators UI

---

# TODO: Implement Google Calendar Blocking Feature

## Plan
1. Add Google refresh token storage to User model
2. Update Google OAuth to store refresh token
3. Add Google Calendar API integration in events service
4. Add availability checking endpoints
5. Add frontend hooks for availability checking
6. Add UI for calendar blocking in CreateEventModal

## Status: Completed

### Steps:
- [x] Update Prisma schema - add googleRefreshToken to User
- [x] Update Google Strategy - store refresh token
- [x] Install googleapis package
- [x] Update events.service.ts - add Google Calendar methods
- [x] Update events.controller.ts - add availability endpoints
- [x] Update useEvents.ts - add availability hooks
- [x] Update CreateEventModal.tsx - add calendar blocking UI

---

## Notes
- Both features require the API server to be running and database to have the new schema
- Run `npx prisma generate` to update the Prisma client
- For Google Calendar to work, users need to reconnect via OAuth to get refresh tokens

