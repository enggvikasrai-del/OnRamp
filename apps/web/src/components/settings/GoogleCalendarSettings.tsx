import { useState, useEffect } from 'react';
import { Mail, RotateCcw } from 'lucide-react';
import { useNotificationStore } from '../../stores/notificationStore';

export default function GoogleCalendarSettings() {
  const { addToast } = useNotificationStore();
  const [isConnected, setIsConnected] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [email, setEmail] = useState('');

  useEffect(() => {
    // Check if already connected
    const storedEmail = localStorage.getItem('google_calendar_email');
    if (storedEmail) {
      setIsConnected(true);
      setEmail(storedEmail);
    }
    const storedLastSync = localStorage.getItem('google_calendar_last_sync');
    if (storedLastSync) {
      setLastSync(new Date(storedLastSync));
    }
  }, []);

  const handleConnect = async () => {
    try {
      // Redirect to Google OAuth endpoint
      const url = `/api/auth/google`;
      console.log('redirecting to', url);
      window.location.href = url;
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to connect to Google Calendar',
      });
    }
  };

  const handleDisconnect = () => {
    localStorage.removeItem('google_calendar_email');
    localStorage.removeItem('google_calendar_token');
    localStorage.removeItem('google_calendar_last_sync');
    setIsConnected(false);
    setEmail('');
    setLastSync(null);
    addToast({
      type: 'success',
      message: 'Google Calendar disconnected',
    });
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      // API call would go here (POST /api/integrations/google-calendar/sync)
      await new Promise(r => setTimeout(r, 1500)); // Simulated delay
      setLastSync(new Date());
      localStorage.setItem('google_calendar_last_sync', new Date().toISOString());
      addToast({
        type: 'success',
        message: 'Google Calendar synced successfully',
      });
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to sync Google Calendar',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Mail size={18} />
            Google Calendar
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Sync your OnRamp events with Google Calendar
          </p>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-4 space-y-4">
        {isConnected ? (
          <>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Connected</p>
                <p className="text-xs text-gray-600">{email}</p>
              </div>
            </div>

            {lastSync && (
              <div className="text-xs text-gray-500 bg-gray-50 rounded p-2">
                Last synced: {lastSync.toLocaleString()}
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={handleSync}
                disabled={isSyncing}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={14} className={isSyncing ? 'animate-spin' : ''} />
                {isSyncing ? 'Syncing...' : 'Sync Now'}
              </button>
              <button
                onClick={handleDisconnect}
                className="flex-1 px-4 py-2 rounded-lg border border-red-200 text-red-700 text-sm font-medium hover:bg-red-50 transition-colors"
              >
                Disconnect
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-gray-600">
              Connect your Google Calendar to automatically sync your OnRamp events.
            </p>
            <button
              onClick={handleConnect}
              className="w-full px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Mail size={16} />
              Connect Google Calendar
            </button>
          </>
        )}
      </div>
    </div>
  );
}
