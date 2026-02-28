import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import dayjs from 'dayjs';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date | null | undefined) {
  if (!date) return '';
  return dayjs(date).format('D MMM');
}

export function formatTime(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export const STATUS_LABELS: Record<string, string> = {
  NEW: 'New', SCHEDULED: 'Scheduled', IN_PROGRESS: 'In Progress',
  UNDER_REVIEW: 'Under Review', COMPLETED: 'Completed', BLOCKED: 'Blocked',
};

export const STATUS_COLORS: Record<string, string> = {
  NEW: 'bg-gray-100 text-gray-600', SCHEDULED: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-700', UNDER_REVIEW: 'bg-purple-100 text-purple-700',
  COMPLETED: 'bg-green-100 text-green-700', BLOCKED: 'bg-red-100 text-red-700',
};
