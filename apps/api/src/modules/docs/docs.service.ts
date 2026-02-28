import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DocsService {
  constructor(private prisma: PrismaService) {}

  findAll(projectId: string) {
    return this.prisma.document.findMany({
      where: { projectId },
      include: { createdBy: { select: { id: true, name: true, avatar: true } } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const doc = await this.prisma.document.findUnique({
      where: { id },
      include: { createdBy: { select: { id: true, name: true, avatar: true } }, project: true },
    });
    if (!doc) throw new NotFoundException('Document not found');
    return doc;
  }

  create(data: any) {
    return this.prisma.document.create({
      data: { title: data.title, projectId: data.projectId, createdById: data.createdById, content: {} },
      include: { createdBy: { select: { id: true, name: true, avatar: true } } },
    });
  }

  updateContent(id: string, content: any) {
    return this.prisma.document.update({ where: { id }, data: { content } });
  }

  update(id: string, data: any) {
    return this.prisma.document.update({ where: { id }, data });
  }

  remove(id: string) {
    return this.prisma.document.delete({ where: { id } });
  }
}
