import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { PermissionsGuard } from '../../common/guards';
import { TenantInterceptor } from '../../common/interceptors';
import { CurrentUser, RequirePermissions } from '../../common/decorators';
import type { AuthenticatedUser } from '../../common/interfaces';
import { ComplianceService } from '../services/compliance.service';
import { CreateFrameworkDto, UpdateFrameworkDto, FrameworkQueryDto } from '../dto/framework.dto';
import { CreateRequirementDto, UpdateRequirementDto, RequirementQueryDto } from '../dto/requirement.dto';
import { CreateControlDto, UpdateControlDto, ControlQueryDto } from '../dto/control.dto';

@UseGuards(PermissionsGuard)
@UseInterceptors(TenantInterceptor)
@Controller('api/v1/compliance')
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  // Frameworks
  @Post('frameworks')
  @RequirePermissions('Compliance.Framework.Create')
  createFramework(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateFrameworkDto) {
    return this.complianceService.createFramework(user.tenantId, user.userId, dto);
  }

  @Get('frameworks')
  @RequirePermissions('Compliance.Framework.View')
  findFrameworks(@CurrentUser() user: AuthenticatedUser, @Query() query: FrameworkQueryDto) {
    return this.complianceService.findFrameworks(user.tenantId, query);
  }

  @Get('frameworks/:id')
  @RequirePermissions('Compliance.Framework.View')
  findFramework(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.complianceService.findFramework(id, user.tenantId);
  }

  @Put('frameworks/:id')
  @RequirePermissions('Compliance.Framework.Update')
  updateFramework(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateFrameworkDto) {
    return this.complianceService.updateFramework(id, user.tenantId, user.userId, dto);
  }

  @Delete('frameworks/:id')
  @RequirePermissions('Compliance.Framework.Delete')
  deleteFramework(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.complianceService.deleteFramework(id, user.tenantId, user.userId);
  }

  // Requirements
  @Post('requirements')
  @RequirePermissions('Compliance.Requirement.Create')
  createRequirement(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateRequirementDto) {
    return this.complianceService.createRequirement(user.tenantId, user.userId, dto);
  }

  @Get('requirements')
  @RequirePermissions('Compliance.Requirement.View')
  findRequirements(@CurrentUser() user: AuthenticatedUser, @Query() query: RequirementQueryDto) {
    return this.complianceService.findRequirements(user.tenantId, query);
  }

  @Get('requirements/:id')
  @RequirePermissions('Compliance.Requirement.View')
  findRequirement(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.complianceService.findRequirement(id, user.tenantId);
  }

  @Put('requirements/:id')
  @RequirePermissions('Compliance.Requirement.Update')
  updateRequirement(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateRequirementDto) {
    return this.complianceService.updateRequirement(id, user.tenantId, user.userId, dto);
  }

  @Delete('requirements/:id')
  @RequirePermissions('Compliance.Requirement.Delete')
  deleteRequirement(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.complianceService.deleteRequirement(id, user.tenantId, user.userId);
  }

  // Controls
  @Post('controls')
  @RequirePermissions('Compliance.Control.Create')
  createControl(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateControlDto) {
    return this.complianceService.createControl(user.tenantId, user.userId, dto);
  }

  @Get('controls')
  @RequirePermissions('Compliance.Control.View')
  findControls(@CurrentUser() user: AuthenticatedUser, @Query() query: ControlQueryDto) {
    return this.complianceService.findControls(user.tenantId, query);
  }

  @Get('controls/:id')
  @RequirePermissions('Compliance.Control.View')
  findControl(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.complianceService.findControl(id, user.tenantId);
  }

  @Put('controls/:id')
  @RequirePermissions('Compliance.Control.Update')
  updateControl(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateControlDto) {
    return this.complianceService.updateControl(id, user.tenantId, user.userId, dto);
  }

  @Delete('controls/:id')
  @RequirePermissions('Compliance.Control.Delete')
  deleteControl(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.complianceService.deleteControl(id, user.tenantId, user.userId);
  }
}
