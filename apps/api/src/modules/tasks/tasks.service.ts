import { Injectable, NotFoundException, BadRequestException, Logger, InternalServerErrorException, Inject } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksGateway } from './tasks.gateway';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private prisma: PrismaService,
    private tasksGateway: TasksGateway,
  ) {}

  async findAll(filters: { projectId?: string; assigneeId?: string }) {
    return this.prisma.task.findMany({
      where: {
        ...(filters.projectId && { projectId: filters.projectId }),
        ...(filters.assigneeId && { responsibleId: filters.assigneeId }),
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        responsible: { select: { id: true, name: true, avatar: true } },
        reporter: { select: { id: true, name: true, avatar: true } },
        subtasks: true,
        attachments: true,
        _count: { select: { comments: true, followers: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        project: true,
        responsible: { select: { id: true, name: true, avatar: true } },
        reporter: { select: { id: true, name: true, avatar: true } },
        subtasks: true,
        attachments: true,
        followers: { include: { user: { select: { id: true, name: true, avatar: true } } } },
        collaborators: { include: { user: { select: { id: true, name: true, avatar: true, email: true } } } },
        comments: { include: { author: { select: { id: true, name: true, avatar: true } } }, orderBy: { createdAt: 'asc' } },
      },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  // reporterId is the user creating the task; workspaceId is used to
  // ensure the project belongs to the same workspace. The DTO requires a
  // projectId, but invalid or foreign ids previously bubbled up as
  // unhandled Prisma errors (500). We validate ahead of time and return a
  // user‑friendly 404 if the project is missing.
  async create(
    dto: CreateTaskDto,
    reporterId: string,
    workspaceId: string,
  ) {
    this.logger.log(`Creating task: ${JSON.stringify({ dto, reporterId, workspaceId })}`);

    try {
      // Validate reporterId is provided
      if (!reporterId) {
        throw new BadRequestException('User not authenticated. Please re-login.');
      }

      // Validate workspaceId is provided
      if (!workspaceId) {
        throw new NotFoundException('User workspace not found. Please re-login.');
      }

      // Validate dto has required fields
      if (!dto.title) {
        throw new BadRequestException('Task title is required');
      }

      if (!dto.projectId) {
        throw new BadRequestException('Project is required');
      }

      // validate project belongs to workspace
      const project = await this.prisma.project.findUnique({
        where: { id: dto.projectId },
      });
      if (!project) {
        throw new NotFoundException('Project not found');
      }
      if (project.workspaceId !== workspaceId) {
        throw new NotFoundException('Project not found in your workspace');
      }

      // Only include valid fields for Task model
      // if no responsibleId was provided, assign the reporter themselves so
      // new tasks show up in "my work" by default
      const taskData = {
        title: dto.title,
        description: dto.description || undefined,
        status: (dto.status || 'NEW') as any,
        type: dto.type || 'Operational',
        priority: dto.priority || 'normal',
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        estimatedTime: dto.estimatedTime || undefined,
        projectId: dto.projectId,
        responsibleId: dto.responsibleId || reporterId,
        scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : undefined,
        reporterId,
      };

      this.logger.log(`Creating task with data: ${JSON.stringify(taskData)}`);

      const task = await this.prisma.task.create({
        data: taskData,
        include: {
          project: { select: { id: true, name: true, color: true } },
          responsible: { select: { id: true, name: true, avatar: true } },
        },
      });

      // Emit real-time update
      this.tasksGateway.broadcastTaskCreate(task);

      return task;
    } catch (error) {
      this.logger.error(`Error creating task: ${error.message}`, error.stack);
      // Re-throw known exceptions
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      // Wrap unknown errors
      throw new InternalServerErrorException('Failed to create task. Please try again.');
    }
  }

  async update(id: string, dto: UpdateTaskDto) {
    const task = await this.prisma.task.update({
      where: { id },
      data: dto,
      include: {
        project: { select: { id: true, name: true, color: true } },
        responsible: { select: { id: true, name: true, avatar: true } },
        subtasks: true,
      },
    });

    // Emit real-time update
    this.tasksGateway.broadcastTaskUpdate(task);

    return task;
  }

  async remove(id: string) {
    // Fetch task before deletion to get projectId and workspaceId
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { project: { select: { id: true, workspaceId: true } } },
    });

    await this.prisma.task.delete({ where: { id } });

    // Emit real-time update
    if (task) {
      this.tasksGateway.broadcastTaskDelete(id, task.projectId, task.project.workspaceId);
    }

    return task;
  }

  async addSubtask(taskId: string, title: string) {
    return this.prisma.subtask.create({ data: { taskId, title } });
  }

  async toggleSubtask(subtaskId: string) {
    const sub = await this.prisma.subtask.findUnique({ where: { id: subtaskId } });
    return this.prisma.subtask.update({
      where: { id: subtaskId },
      data: { completed: !sub.completed },
    });
  }

  async followTask(taskId: string, userId: string) {
    const exists = await this.prisma.taskFollower.findUnique({
      where: { userId_taskId: { userId, taskId } },
    });
    if (exists) {
      return this.prisma.taskFollower.delete({ where: { userId_taskId: { userId, taskId } } });
    }
    return this.prisma.taskFollower.create({ data: { userId, taskId } });
  }

  async addComment(taskId: string, content: string, authorId: string) {
    return this.prisma.comment.create({
      data: { taskId, content, authorId },
      include: { author: { select: { id: true, name: true, avatar: true } } },
    });
  }

  async getComments(taskId: string) {
    return this.prisma.comment.findMany({
      where: { taskId },
      include: { author: { select: { id: true, name: true, avatar: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  // Collaborator management
  async addCollaborator(taskId: string, userId: string) {
    // Check if task exists
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    // Check if user exists
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // Check if already a collaborator
    const existing = await this.prisma.taskCollaborator.findUnique({
      where: { userId_taskId: { userId, taskId } },
    });
    if (existing) return existing;

    return this.prisma.taskCollaborator.create({
      data: { userId, taskId },
    });
  }

  async removeCollaborator(taskId: string, userId: string) {
    const existing = await this.prisma.taskCollaborator.findUnique({
      where: { userId_taskId: { userId, taskId } },
    });
    if (!existing) throw new NotFoundException('Collaborator not found');

    return this.prisma.taskCollaborator.delete({
      where: { userId_taskId: { userId, taskId } },
    });
  }

  async getCollaborators(taskId: string) {
    return this.prisma.taskCollaborator.findMany({
      where: { taskId },
      include: { user: { select: { id: true, name: true, avatar: true, email: true } } },
    });
  }
}
