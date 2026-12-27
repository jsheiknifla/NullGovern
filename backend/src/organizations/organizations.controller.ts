import { Controller, Get, Put, Body, Param, UseGuards, UseInterceptors } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { UpdateOrganizationDto } from './dto/organization.dto';
import { CurrentUser, RequirePermissions } from '../common/decorators';
import { PermissionsGuard } from '../common/guards';
import { TenantInterceptor } from '../common/interceptors';
import type { AuthenticatedUser } from '../common/interfaces';

@Controller('api/v1/organizations')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class OrganizationsController {
  constructor(private readonly orgsService: OrganizationsService) {}

  @Get('current')
  getCurrent(@CurrentUser() user: AuthenticatedUser) {
    return this.orgsService.findById(user.tenantId);
  }

  @Put('current')
  @RequirePermissions('organizations:edit')
  updateCurrent(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateOrganizationDto,
  ) {
    return this.orgsService.update(user.tenantId, dto);
  }

  @Get('current/members')
  @RequirePermissions('users:view')
  getMembers(@CurrentUser() user: AuthenticatedUser) {
    return this.orgsService.getOrgMembers(user.tenantId);
  }

  @Get(':id')
  @RequirePermissions('organizations:view')
  findOne(@Param('id') id: string) {
    return this.orgsService.findById(id);
  }
}
