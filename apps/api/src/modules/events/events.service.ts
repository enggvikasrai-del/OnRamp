import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TasksGateway } from '../tasks/tasks.gateway';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';

@Injectable()
export class EventsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => TasksGateway))
    private tasksGateway: TasksGateway,
    private config: ConfigService,
  ) {}

  // Google Calendar integration for blocking
  private async getGoogleCalendarClient(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.googleRefreshToken) {
      return null;
    }

    const oauth2Client = new google.auth.OAuth2(
      this.config.get('GOOGLE_CLIENT_ID'),
      this.config.get('GOOGLE_CLIENT_SECRET'),
      this.config.get('GOOGLE_CALLBACK_URL'),
    );
    
    oauth2Client.setCredentials({ refresh_token: user.googleRefreshToken });
    return google.calendar({ version: 'v3', auth: oauth2Client });
  }

  // Check if a time slot is free in Google Calendar
  async checkGoogleCalendarAvailability(userId: string, startTime: Date, endTime: Date) {
    const calendar = await this.getGoogleCalendarClient(userId);
    if (!calendar) {
      return { available: true, reason: 'not_connected' };
    }

    try {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      const response = await calendar.freebusy.query({
        requestBody: {
          timeMin: startTime.toISOString(),
          timeMax: endTime.toISOString(),
          items: [{ id: user?.email || 'primary' }],
        },
      });

      const busySlots = response.data.calendars?.[user?.email || 'primary']?.busy || [];
      return {
        available: busySlots.length === 0,
        busySlots: busySlots,
        reason: busySlots.length > 0 ? 'busy' : 'free',
      };
    } catch (error) {
      console.error('Error checking Google Calendar:', error);
      return { available: true, reason: 'error' };
    }
  }

  // Find available time slots in Google Calendar
  async findAvailableSlots(userId: string, date: string, durationMinutes: number = 60) {
    const calendar = await this.getGoogleCalendarClient(userId);
    if (!calendar) {
      return { slots: [], reason: 'not_connected' };
    }

    try {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      const startOfDay = new Date(`${date}T09:00:00`);
      const endOfDay = new Date(`${date}T17:00:00`);

      const response = await calendar.freebusy.query({
        requestBody: {
          timeMin: startOfDay.toISOString(),
          timeMax: endOfDay.toISOString(),
          items: [{ id: user?.email || 'primary' }],
        },
      });

      const busySlots = response.data.calendars?.[user?.email || 'primary']?.busy || [];
      
      // Find free slots
      const slots: { start: string; end: string }[] = [];
      let current = startOfDay;

      for (const busy of busySlots) {
        const busyStart = new Date(busy.start);
        const busyEnd = new Date(busy.end);

        // Check if there's a gap before this busy slot
        const gapMinutes = (busyStart.getTime() - current.getTime()) / (1000 * 60);
        if (gapMinutes >= durationMinutes) {
          slots.push({
            start: current.toISOString(),
            end: new Date(current.getTime() + durationMinutes * 60 * 1000).toISOString(),
          });
        }
        current = busyEnd;
      }

      // Check if there's time after the last busy slot
      if ((endOfDay.getTime() - current.getTime()) / (1000 * 60) >= durationMinutes) {
        slots.push({
          start: current.toISOString(),
          end: new Date(current.getTime() + durationMinutes * 60 * 1000).toISOString(),
        });
      }

      return { slots, reason: 'found' };
    } catch (error) {
      console.error('Error finding available slots:', error);
      return { slots: [], reason: 'error' };
    }
  }

  findAll(workspaceId: string, from?: string, to?: string) {
    return this.prisma.event.findMany({
      where: {
        workspaceId,
        ...(from && to && { startTime: { gte: new Date(from), lte: new Date(to) } }),
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        participants: { include: { user: { select: { id: true, name: true, avatar: true } } } },
      },
      orderBy: { startTime: 'asc' },
    });
  }

  async create(data: any) {
    const { participantIds, ...eventData } = data;
    try {
      const event = await this.prisma.event.create({
        data: {
          ...eventData,
          participants: participantIds
            ? { create: participantIds.map((id: string) => ({ userId: id })) }
            : undefined,
        },
        include: {
          project: { select: { id: true, name: true, color: true } },
          participants: { include: { user: { select: { id: true, name: true, avatar: true } } } },
        },
      });

      // Emit real-time update
      this.tasksGateway.broadcastEventCreate(event);

      return event;
    } catch (error) {
      throw error;
    }
  }

  async update(id: string, data: any) {
    const event = await this.prisma.event.update({
      where: { id },
      data,
      include: {
        project: { select: { id: true, name: true, color: true } },
        participants: { include: { user: { select: { id: true, name: true, avatar: true } } } },
      },
    });

    // Emit real-time update
    this.tasksGateway.broadcastEventUpdate(event);

    return event;
  }

  async remove(id: string) {
    // Fetch event before deletion to get projectId and workspaceId
    const event = await this.prisma.event.findUnique({
      where: { id },
      select: { id: true, projectId: true, workspaceId: true },
    });

    await this.prisma.event.delete({ where: { id } });

    // Emit real-time update
    if (event) {
      this.tasksGateway.broadcastEventDelete(id, event.projectId || '', event.workspaceId);
    }

    return event;
  }
}
