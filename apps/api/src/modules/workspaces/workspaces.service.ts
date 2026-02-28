import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class WorkspacesService {
  constructor(private prisma: PrismaService) {}

  async findOne(id: string) {
    const ws = await this.prisma.workspace.findUnique({
      where: { id },
      include: { teams: { include: { projects: true } }, users: { select: { id: true, name: true, email: true, avatar: true, role: true } } },
    });
    if (!ws) throw new NotFoundException('Workspace not found');
    return ws;
  }

  update(id: string, data: any) {
    return this.prisma.workspace.update({ where: { id }, data });
  }

  async inviteUser(workspaceId: string, email: string) {
    // In production: send invite email via SendGrid
    return { message: `Invitation sent to ${email}` };
  }

  getMembers(workspaceId: string) {
    return this.prisma.user.findMany({
      where: { workspaceId },
      select: { id: true, name: true, email: true, avatar: true, role: true },
    });
  }
}
