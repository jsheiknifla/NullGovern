import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { RbacService } from './rbac.service';
import { CurrentUser, RequirePermissions } from '../common/decorators';
import { PermissionsGuard } from '../common/guards';
import { TenantInterceptor } from '../common/interceptors';
import type { AuthenticatedUser } from '../common/interfaces';
import { IsString, IsOptional, IsArray, IsBoolean } from 'class-validator';

class CreateRoleDto {
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
}

class AssignPermissionsDto {
  @IsArray() permissionIds: string[];
}

class UserOverrideDto {
  @IsString() userId: string;
  @IsString() permissionId: string;
  @IsBoolean() allowed: boolean;
}

@Controller('api/v1/rbac')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class RbacController {
  constructor(private readonly rbacService: RbacService) {}

  @Get('roles')
  @RequirePermissions('roles:view')
  getRoles(@CurrentUser() user: AuthenticatedUser) {
    return this.rbacService.findAllRoles(user.tenantId);
  }

  @Post('roles')
  @RequirePermissions('roles:create')
  createRole(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateRoleDto) {
    return this.rbacService.createRole(user.tenantId, dto.name, dto.description ?? '');
  }

  @Put('roles/:id')
  @RequirePermissions('roles:edit')
  updateRole(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateRoleDto,
  ) {
    return this.rbacService.updateRole(id, user.tenantId, dto.name, dto.description ?? '');
  }

  @Delete('roles/:id')
  @RequirePermissions('roles:delete')
  deleteRole(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.rbacService.deleteRole(id, user.tenantId);
  }

  @Put('roles/:id/permissions')
  @RequirePermissions('permissions:manage')
  assignPermissions(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AssignPermissionsDto,
  ) {
    return this.rbacService.assignPermissionsToRole(id, dto.permissionIds, user.tenantId);
  }

  @Get('permissions')
  @RequirePermissions('roles:view')
  getPermissions(@CurrentUser() user: AuthenticatedUser) {
    return this.rbacService.findAllPermissions(user.tenantId);
  }

  @Post('overrides')
  @RequirePermissions('permissions:manage')
  setOverride(@CurrentUser() user: AuthenticatedUser, @Body() dto: UserOverrideDto) {
    return this.rbacService.setUserOverride(user.tenantId, dto.userId, dto.permissionId, dto.allowed);
  }
}
