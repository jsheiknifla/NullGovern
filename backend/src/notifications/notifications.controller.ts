import { Controller, Get, Put, Param, UseGuards, UseInterceptors } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CurrentUser } from '../common/decorators';
import { PermissionsGuard } from '../common/guards';
import { TenantInterceptor } from '../common/interceptors';
import type { AuthenticatedUser } from '../common/interfaces';

@Controller('api/v1/notifications')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  getUnread(@CurrentUser() user: AuthenticatedUser) {
    return this.notificationsService.getUnread(user.userId, user.tenantId);
  }

  @Put(':id/read')
  markRead(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.notificationsService.markRead(id, user.userId);
  }
}
