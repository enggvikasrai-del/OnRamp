import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/',
})
export class TasksGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('TasksGateway');

  handleConnection(client: Socket) {
    this.logger.debug(`Client connected: ${client.id}`);
    const token = client.handshake.auth?.token;
    if (token) {
      client.data.userId = this.extractUserIdFromToken(token);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  private extractUserIdFromToken(token: string): string | null {
    try {
      // In a real implementation, you'd decode the JWT here
      // For now, this is a placeholder
      return token;
    } catch {
      return null;
    }
  }

  @SubscribeMessage('join:project')
  handleJoinProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { projectId: string }
  ) {
    const room = `project:${data.projectId}`;
    client.join(room);
    this.logger.debug(`Client ${client.id} joined ${room}`);
    client.emit('joined:project', { projectId: data.projectId });
  }

  @SubscribeMessage('leave:project')
  handleLeaveProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { projectId: string }
  ) {
    const room = `project:${data.projectId}`;
    client.leave(room);
    this.logger.debug(`Client ${client.id} left ${room}`);
  }

  @SubscribeMessage('join:workspace')
  handleJoinWorkspace(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { workspaceId: string }
  ) {
    const room = `workspace:${data.workspaceId}`;
    client.join(room);
    this.logger.debug(`Client ${client.id} joined ${room}`);
    client.emit('joined:workspace', { workspaceId: data.workspaceId });
  }

  @SubscribeMessage('task:created')
  handleTaskCreated(
    @ConnectedSocket() client: Socket,
    @MessageBody() task: any
  ) {
    if (task.projectId) {
      this.server.to(`project:${task.projectId}`).emit('task:create', {
        task,
        projectId: task.projectId,
        workspaceId: task.workspaceId,
      });
    }
  }

  @SubscribeMessage('task:updated')
  handleTaskUpdated(
    @ConnectedSocket() client: Socket,
    @MessageBody() task: any
  ) {
    if (task.projectId) {
      this.server.to(`project:${task.projectId}`).emit('task:update', {
        taskId: task.id,
        changes: task,
        projectId: task.projectId,
        workspaceId: task.workspaceId,
      });
    }
  }

  @SubscribeMessage('task:deleted')
  handleTaskDeleted(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { id: string; projectId?: string }
  ) {
    if (data.projectId) {
      this.server.to(`project:${data.projectId}`).emit('task:delete', {
        taskId: data.id,
        projectId: data.projectId,
      });
    }
  }

  @SubscribeMessage('event:created')
  handleEventCreated(
    @ConnectedSocket() client: Socket,
    @MessageBody() event: any
  ) {
    if (event.projectId) {
      this.server.to(`project:${event.projectId}`).emit('event:create', {
        event,
        projectId: event.projectId,
        workspaceId: event.workspaceId,
      });
    } else {
      this.server.emit('event:create', {
        event,
        workspaceId: event.workspaceId,
      });
    }
  }

  @SubscribeMessage('event:updated')
  handleEventUpdated(
    @ConnectedSocket() client: Socket,
    @MessageBody() event: any
  ) {
    if (event.projectId) {
      this.server.to(`project:${event.projectId}`).emit('event:update', {
        eventId: event.id,
        changes: event,
        projectId: event.projectId,
        workspaceId: event.workspaceId,
      });
    }
  }

  @SubscribeMessage('event:deleted')
  handleEventDeleted(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { id: string; projectId?: string }
  ) {
    if (data.projectId) {
      this.server.to(`project:${data.projectId}`).emit('event:delete', {
        eventId: data.id,
        projectId: data.projectId,
      });
    }
  }

  // Public methods for other services to broadcast updates
  broadcastTaskUpdate(task: any) {
    if (task.projectId) {
      this.server.to(`project:${task.projectId}`).emit('task:update', {
        taskId: task.id,
        changes: task,
        projectId: task.projectId,
        workspaceId: task.workspaceId,
      });
    }
  }

  broadcastTaskCreate(task: any) {
    if (task.projectId) {
      this.server.to(`project:${task.projectId}`).emit('task:create', {
        task,
        projectId: task.projectId,
        workspaceId: task.workspaceId,
      });
    }
  }

  broadcastTaskDelete(taskId: string, projectId: string, workspaceId: string) {
    this.server.to(`project:${projectId}`).emit('task:delete', {
      taskId,
      projectId,
      workspaceId,
    });
  }

  broadcastEventCreate(event: any) {
    const room = event.projectId ? `project:${event.projectId}` : '*';
    if (event.projectId) {
      this.server.to(room).emit('event:create', {
        event,
        projectId: event.projectId,
        workspaceId: event.workspaceId,
      });
    }
  }

  broadcastEventUpdate(event: any) {
    if (event.projectId) {
      this.server.to(`project:${event.projectId}`).emit('event:update', {
        eventId: event.id,
        changes: event,
        projectId: event.projectId,
        workspaceId: event.workspaceId,
      });
    }
  }

  broadcastEventDelete(eventId: string, projectId: string, workspaceId: string) {
    if (projectId) {
      this.server.to(`project:${projectId}`).emit('event:delete', {
        eventId,
        projectId,
        workspaceId,
      });
    }
  }
}
