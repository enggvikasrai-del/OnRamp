import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ProjectsService } from './projects.service';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(
    private projectsService: ProjectsService,
    private prisma: PrismaService,
  ) {}

  @Get()
  findAll(@CurrentUser() user: any) {
    return this.projectsService.findAll(user.workspaceId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Post()
  async create(@Body() body: { name: string; color?: string; teamId?: string }, @CurrentUser() user: any) {
    let teamId = body.teamId;
    
    // If no teamId provided, get first team or create a default one
    if (!teamId) {
      const existingTeam = await this.prisma.team.findFirst({
        where: { workspaceId: user.workspaceId },
      });
      
      if (existingTeam) {
        teamId = existingTeam.id;
      } else {
        // Create a default team
        const newTeam = await this.prisma.team.create({
          data: {
            name: 'My Team',
            color: '#1A6CF8',
            workspaceId: user.workspaceId,
          },
        });
        teamId = newTeam.id;
      }
    }

    return this.projectsService.create({
      ...body,
      teamId,
      workspaceId: user.workspaceId,
    });
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.projectsService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }
}
