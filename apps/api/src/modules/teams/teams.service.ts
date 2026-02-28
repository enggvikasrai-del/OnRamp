import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) {}

  findAll(workspaceId: string) {
    return this.prisma.team.findMany({
      where: { workspaceId },
      include: { projects: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  create(data: any) {
    return this.prisma.team.create({ data, include: { projects: true } });
  }

  update(id: string, data: any) {
    return this.prisma.team.update({ where: { id }, data });
  }

  remove(id: string) {
    return this.prisma.team.delete({ where: { id } });
  }
}
