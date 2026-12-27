import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  ParseUUIDPipe,
} from '@nestjs/common';
import { RiskService } from '../services/risk.service';
import { CreateRiskDto, UpdateRiskDto, RiskQueryDto } from '../dto/risk.dto';
import { PermissionsGuard } from '../../common/guards';
import { TenantInterceptor } from '../../common/interceptors';
import { CurrentUser, RequirePermissions } from '../../common/decorators';
import type { AuthenticatedUser } from '../../common/interfaces';

@Controller('api/v1/risks')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class RiskController {
  constructor(private readonly riskService: RiskService) {}

  @Post()
  @RequirePermissions('Risk.Create')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateRiskDto,
  ) {
    return this.riskService.create(user.tenantId, user.userId, dto);
  }

  @Get()
  @RequirePermissions('Risk.View')
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: RiskQueryDto,
  ) {
    return this.riskService.findAll(user.tenantId, query);
  }

  @Get('categories')
  @RequirePermissions('Risk.View')
  findCategories(@CurrentUser() user: AuthenticatedUser) {
    return this.riskService.findAllCategories(user.tenantId);
  }

  @Get(':id')
  @RequirePermissions('Risk.View')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.riskService.findOne(id, user.tenantId);
  }

  @Put(':id')
  @RequirePermissions('Risk.Update')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateRiskDto,
  ) {
    return this.riskService.update(id, user.tenantId, user.userId, dto);
  }

  @Delete(':id')
  @RequirePermissions('Risk.Delete')
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.riskService.remove(id, user.tenantId, user.userId);
  }
}
