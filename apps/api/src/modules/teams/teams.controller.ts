import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TeamsService } from './teams.service';

@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamsController {
  constructor(private service: TeamsService) {}

  @Get()
  findAll(@CurrentUser() user: any) {
    return this.service.findAll(user.workspaceId);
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
}
