# Google OAuth Setup Guide

## Overview
The OnRamp application now supports Google OAuth for calendar integration. This guide explains how to set up real Google credentials.

## Prerequisites
- Google Cloud Console access ([console.cloud.google.com](https://console.cloud.google.com))
- A Google Cloud project (create one if needed)

## Step 1: Create OAuth 2.0 Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select or create a project
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. If prompted, set up the OAuth consent screen first:
   - User type: **External**
   - Add required scopes:
     - `email`
     - `profile`
     - `https://www.googleapis.com/auth/calendar`
6. For **Application type**, select **Web application**
7. Add **Authorized redirect URIs**:
   - `http://localhost:3001/api/auth/google/callback` (development)
   - `https://yourdomain.com/api/auth/google/callback` (production)
8. Click **Create** and copy the **Client ID** and **Client Secret**

## Step 2: Configure Environment Variables

### Backend (.env)
```bash
GOOGLE_CLIENT_ID="your-client-id-here"
GOOGLE_CLIENT_SECRET="your-client-secret-here"
GOOGLE_CALLBACK_URL="http://localhost:3001/api/auth/google/callback"
CLIENT_URL="http://localhost:5175"
```

### Frontend (.env.local)
```bash
VITE_API_URL=http://localhost:3001
VITE_SOCKET_URL=http://localhost:3001
VITE_GOOGLE_CLIENT_ID=your-client-id-here
VITE_GOOGLE_CALENDAR_REDIRECT_URI=http://localhost:5173/auth/callback
```

## Step 3: Test the Integration

1. **Start the services**:
   ```bash
   cd apps/api && npm run dev
   cd apps/web && npm run dev
   ```

2. **Log in** to the application

3. **Open Settings** (gear icon, top-right)

4. Go to the **Integrations** tab

5. Click **Connect Google Calendar**

6. Follow the Google OAuth flow:
   - You'll be redirected to Google login (if not already signed in)
   - Grant permission to access email, profile, and calendar
   - You'll be redirected back to OnRamp with a token

7. **Success!** Your Google account is now connected to OnRamp

## How It Works

### OAuth Flow
```
1. User clicks "Connect Google Calendar"
   ↓
2. Frontend redirects to /api/auth/google
   ↓
3. Backend initiates Google OAuth
   ↓
4. Google shows consent screen
   ↓
5. User grants permission
   ↓
6. Google redirects to /api/auth/google/callback with code
   ↓
7. Backend exchanges code for tokens + user info
   ↓
8. Backend creates/updates user with googleId
   ↓
9. Backend redirects to frontend with JWT token
   ↓
10. Frontend stores token in auth store
   ↓
11. User is now logged in via Google
```

### Data Storage
- **Google ID**: Stored in `User.googleId` field for account linking
- **JWT Token**: Used for subsequent API requests
- **Calendar sync**: When implemented, uses Google Calendar API with stored tokens

## Troubleshooting

### "Invalid client" error
- **Cause**: Client ID or secret is incorrect
- **Fix**: Double-check credentials in Google Console and .env file

### Redirect URI mismatch error
- **Cause**: Callback URL doesn't match Google Console settings
- **Fix**: Ensure `GOOGLE_CALLBACK_URL` and `VITE_GOOGLE_CALENDAR_REDIRECT_URI` match exactly what you registered in Google Console

### "Callback not found" error
- **Cause**: Backend server isn't running or route is unreachable
- **Fix**: Ensure backend is running on port 3001 and `CLIENT_URL` is correct

### Token not persisting
- **Cause**: localStorage might be disabled or auth store not initialized
- **Fix**: Check browser console for errors, ensure cookies/storage are enabled

## Testing Without Real Credentials

For demo/testing purposes, you can use the dummy credentials:
- The OAuth flow will fail, but the setup is ready for real credentials
- Manually set `localStorage` for testing:
  ```javascript
  localStorage.setItem('onramp-auth', JSON.stringify({
    token: 'test-token',
    user: { id: '1', email: 'test@example.com', name: 'Test User', role: 'owner', workspaceId: '1' }
  }));
  ```

## Next Steps

Once OAuth is working:
1. **Calendar Sync**: Use Google Calendar API to fetch/sync events
2. **Two-way Sync**: Push OnRamp events to Google Calendar
3. **Notifications**: Sync calendar notifications with OnRamp

## References
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Calendar API](https://developers.google.com/calendar/api)
- [Passport.js Google Strategy](http://www.passportjs.org/packages/passport-google-oauth20/)
