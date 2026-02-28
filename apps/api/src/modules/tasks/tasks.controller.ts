import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Logger } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  private readonly logger = new Logger(TasksController.name);

  constructor(private tasksService: TasksService) {}

  @Get()
  findAll(@Query('projectId') projectId: string, @Query('assigneeId') assigneeId: string) {
    return this.tasksService.findAll({ projectId, assigneeId });
  }

  @Get('my-work')
  myWork(@CurrentUser() user: any) {
    return this.tasksService.findAll({ assigneeId: user.id });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTaskDto, @CurrentUser() user: any) {
    this.logger.log(`POST /tasks - user: ${user.id}, workspace: ${user.workspaceId}, dto: ${JSON.stringify(dto)}`);
    // pass workspaceId for project validation
    return this.tasksService.create(dto, user.id, user.workspaceId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }

  @Post(':id/subtasks')
  addSubtask(@Param('id') taskId: string, @Body('title') title: string) {
    return this.tasksService.addSubtask(taskId, title);
  }

  @Put(':id/subtasks/:subtaskId')
  toggleSubtask(@Param('id') taskId: string, @Param('subtaskId') subtaskId: string) {
    return this.tasksService.toggleSubtask(subtaskId);
  }

  @Post(':id/follow')
  followTask(@Param('id') taskId: string, @CurrentUser() user: any) {
    return this.tasksService.followTask(taskId, user.id);
  }

  @Post(':id/comments')
  addComment(@Param('id') taskId: string, @Body('content') content: string, @CurrentUser() user: any) {
    return this.tasksService.addComment(taskId, content, user.id);
  }

  @Get(':id/comments')
  getComments(@Param('id') taskId: string) {
    return this.tasksService.getComments(taskId);
  }

  // Collaborator endpoints
  @Post(':id/collaborators')
  addCollaborator(@Param('id') taskId: string, @Body('userId') userId: string) {
    return this.tasksService.addCollaborator(taskId, userId);
  }

  @Delete(':id/collaborators/:userId')
  removeCollaborator(@Param('id') taskId: string, @Param('userId') userId: string) {
    return this.tasksService.removeCollaborator(taskId, userId);
  }

  @Get(':id/collaborators')
  getCollaborators(@Param('id') taskId: string) {
    return this.tasksService.getCollaborators(taskId);
  }
}
