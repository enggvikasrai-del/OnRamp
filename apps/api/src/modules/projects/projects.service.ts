import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  findAll(workspaceId: string) {
    return this.prisma.project.findMany({
      where: { workspaceId },
      include: { team: true, _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: { team: true, tasks: { include: { responsible: { select: { id: true, name: true, avatar: true } } } } },
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  create(data: any) {
    return this.prisma.project.create({ data, include: { team: true } });
  }

  update(id: string, data: any) {
    return this.prisma.project.update({ where: { id }, data, include: { team: true } });
  }

  remove(id: string) {
    return this.prisma.project.delete({ where: { id } });
  }
}
