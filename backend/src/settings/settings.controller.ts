import { Controller, Get, Put, Body, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { CurrentUser, RequirePermissions } from '../common/decorators';
import { PermissionsGuard } from '../common/guards';
import { TenantInterceptor } from '../common/interceptors';
import type { AuthenticatedUser } from '../common/interfaces';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SettingEntryDto {
  @IsString() key: string;
  value: any;
  @IsOptional() @IsString() group?: string;
}

class BulkSettingsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SettingEntryDto)
  settings: SettingEntryDto[];
}

@Controller('api/v1/settings')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @RequirePermissions('settings:view')
  getAll(@CurrentUser() user: AuthenticatedUser) {
    return this.settingsService.getAll(user.tenantId);
  }

  @Get('group')
  @RequirePermissions('settings:view')
  getGroup(@CurrentUser() user: AuthenticatedUser, @Query('name') group: string) {
    return this.settingsService.getGroup(user.tenantId, group);
  }

  @Put()
  @RequirePermissions('settings:edit')
  setBulk(@CurrentUser() user: AuthenticatedUser, @Body() dto: BulkSettingsDto) {
    return this.settingsService.setBulk(user.tenantId, dto.settings);
  }
}
