import { Controller, Get, Query, Param, UseGuards, UseInterceptors } from '@nestjs/common';
import { ActivityLogService } from './activity-log.service';
import { CurrentUser, RequirePermissions } from '../common/decorators';
import { PermissionsGuard } from '../common/guards';
import { TenantInterceptor } from '../common/interceptors';
import type { AuthenticatedUser } from '../common/interfaces';

@Controller('api/v1/activity-logs')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class ActivityLogController {
  constructor(private readonly activityLogService: ActivityLogService) {}

  @Get()
  @RequirePermissions('audit:view')
  getLogs(
    @CurrentUser() user: AuthenticatedUser,
    @Query('targetType') targetType?: string,
    @Query('targetId') targetId?: string,
  ) {
    if (targetType && targetId) {
      return this.activityLogService.getLogsForTarget(user.tenantId, targetType, targetId);
    }
    return this.activityLogService.getRecentLogs(user.tenantId);
  }
}
