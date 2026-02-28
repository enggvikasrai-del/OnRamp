import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  sanitizeUser(user: any) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      workspaceId: user.workspaceId,
    };
  }

  update(id: string, data: any) {
    const { password, ...safe } = data;
    return this.prisma.user.update({
      where: { id },
      data: safe,
      select: { id: true, name: true, email: true, avatar: true, role: true },
    });
  }
}
