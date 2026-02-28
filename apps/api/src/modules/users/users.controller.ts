import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private service: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() user: any) {
    return this.service.sanitizeUser(user);
  }

  @Put('me')
  updateMe(@CurrentUser() user: any, @Body() body: any) {
    return this.service.update(user.id, body);
  }
}
