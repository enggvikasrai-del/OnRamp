import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../stores/authStore';

const socket: Socket = io('/', {
  auth: () => {
    const token = useAuthStore.getState().token;
    return { token };
  },
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,
});

export function joinProject(projectId: string) {
  socket.emit('join:project', { projectId });
}

export function joinWorkspace(workspaceId: string) {
  socket.emit('join:workspace', { workspaceId });
}

export function leaveProject(projectId: string) {
  socket.emit('leave:project', { projectId });
}

export default socket;
