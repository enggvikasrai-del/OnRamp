import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { EventsService } from './events.service';

@Controller('events')
@UseGuards(JwtAuthGuard)
export class EventsController {
  constructor(private service: EventsService) {}

  @Get()
  findAll(@CurrentUser() user: any, @Query('from') from: string, @Query('to') to: string) {
    return this.service.findAll(user.workspaceId, from, to);
  }

  @Post()
  create(@Body() body: any, @CurrentUser() user: any) {
    return this.service.create({ ...body, workspaceId: user.workspaceId });
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  // Google Calendar blocking endpoints
  @Get('availability/check')
  checkAvailability(
    @CurrentUser() user: any,
    @Query('startTime') startTime: string,
    @Query('endTime') endTime: string,
  ) {
    return this.service.checkGoogleCalendarAvailability(
      user.id,
      new Date(startTime),
      new Date(endTime),
    );
  }

  @Get('availability/slots')
  findAvailableSlots(
    @CurrentUser() user: any,
    @Query('date') date: string,
    @Query('duration') duration: string,
  ) {
    return this.service.findAvailableSlots(
      user.id,
      date,
      duration ? parseInt(duration) : 60,
    );
  }
}
