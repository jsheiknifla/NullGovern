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
import { InternsService } from '../services/interns.service';
import { CreateInternDto, UpdateInternDto } from '../dto/intern.dto';
import { PermissionsGuard } from '../../common/guards';
import { TenantInterceptor } from '../../common/interceptors';
import { CurrentUser, RequirePermissions } from '../../common/decorators';
import type { AuthenticatedUser } from '../../common/interfaces';

@Controller('api/v1/interns')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class InternsController {
  constructor(private readonly internsService: InternsService) {}

  @Post()
  @RequirePermissions('interns:create')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateInternDto,
  ) {
    return this.internsService.create(user.tenantId, user.userId, dto);
  }

  @Get('dashboard/stats')
  @RequirePermissions('interns:view')
  getDashboardStats(@CurrentUser() user: AuthenticatedUser) {
    return this.internsService.getDashboardStats(user.tenantId);
  }

  @Get()
  @RequirePermissions('interns:view')
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.internsService.findAll(user.tenantId);
  }

  @Get(':id')
  @RequirePermissions('interns:view')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.internsService.findOne(id, user.tenantId);
  }

  @Put(':id')
  @RequirePermissions('interns:edit')
  update(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateInternDto,
  ) {
    return this.internsService.update(id, user.tenantId, user.userId, dto);
  }

  @Delete(':id')
  @RequirePermissions('interns:delete')
  remove(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.internsService.remove(id, user.tenantId, user.userId);
  }
}
