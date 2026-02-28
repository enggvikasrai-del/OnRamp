import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useNotificationStore } from '../../stores/notificationStore';
import { cn } from '../../lib/utils';
import type { Toast } from '../../stores/notificationStore';

const ICON_MAP: Record<Toast['type'], any> = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const BG_MAP: Record<Toast['type'], string> = {
  success: 'bg-green-50 border-green-200',
  error: 'bg-red-50 border-red-200',
  info: 'bg-blue-50 border-blue-200',
  warning: 'bg-yellow-50 border-yellow-200',
};

const TEXT_MAP: Record<Toast['type'], string> = {
  success: 'text-green-800',
  error: 'text-red-800',
  info: 'text-blue-800',
  warning: 'text-yellow-800',
};

const ICON_COLOR_MAP: Record<Toast['type'], string> = {
  success: 'text-green-500',
  error: 'text-red-500',
  info: 'text-blue-500',
  warning: 'text-yellow-500',
};

interface ToastItemProps {
  toast: Toast;
}

function ToastItem({ toast }: ToastItemProps) {
  const { removeToast } = useNotificationStore();
  const Icon = ICON_MAP[toast.type];

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg border shadow-lg animate-in slide-in-from-right-5 duration-300',
        BG_MAP[toast.type]
      )}
    >
      <Icon size={20} className={ICON_COLOR_MAP[toast.type]} />
      <div className="flex-1">
        <p className={cn('text-sm font-medium', TEXT_MAP[toast.type])}>{toast.message}</p>
      </div>
      {toast.action && (
        <button
          onClick={toast.action.onClick}
          className="text-xs font-semibold hover:underline"
        >
          {toast.action.label}
        </button>
      )}
      <button
        onClick={() => removeToast(toast.id)}
        className={cn(TEXT_MAP[toast.type], 'hover:opacity-70 transition-opacity')}
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts } = useNotificationStore();

  return (
    <div className="fixed top-4 right-4 z-60 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} />
        </div>
      ))}
    </div>
  );
}
