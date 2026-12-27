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
  Header,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuditsService } from '../services/audits.service';
import { CreateAuditDto, UpdateAuditDto, AuditQueryDto } from '../dto/audit.dto';
import { CreateAuditFindingDto, UpdateAuditFindingDto } from '../dto/audit-finding.dto';
import { PermissionsGuard } from '../../common/guards';
import { TenantInterceptor } from '../../common/interceptors';
import { CurrentUser, RequirePermissions } from '../../common/decorators';
import type { AuthenticatedUser } from '../../common/interfaces';

@Controller('api/v1/audits')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class AuditsController {
  constructor(private readonly auditsService: AuditsService) {}

  // ── Dashboard Stats & Export ──────────────────────────────────

  @Get('dashboard/stats')
  @RequirePermissions('Audit.View')
  getDashboardStats(@CurrentUser() user: AuthenticatedUser) {
    return this.auditsService.getDashboardStats(user.tenantId);
  }

  @Get('export')
  @RequirePermissions('Audit.Export')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="audits-export.csv"')
  async export(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: AuditQueryDto,
    @Res() res: Response,
  ) {
    const csv = await this.auditsService.exportAuditsCsv(user.tenantId, user.userId, query);
    res.attachment('audits-export.csv');
    return res.status(200).send(csv);
  }

  // ── Audits CRUD ───────────────────────────────────────────────

  @Post()
  @RequirePermissions('Audit.Create')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAuditDto,
  ) {
    return this.auditsService.create(user.tenantId, user.userId, dto);
  }

  @Get()
  @RequirePermissions('Audit.View')
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: AuditQueryDto,
  ) {
    return this.auditsService.findAll(user.tenantId, query);
  }

  @Get(':id')
  @RequirePermissions('Audit.View')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.auditsService.findOne(id, user.tenantId);
  }

  @Put(':id')
  @RequirePermissions('Audit.Update')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateAuditDto,
  ) {
    return this.auditsService.update(id, user.tenantId, user.userId, dto);
  }

  @Delete(':id')
  @RequirePermissions('Audit.Delete')
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.auditsService.remove(id, user.tenantId, user.userId);
  }

  @Post(':id/restore')
  @RequirePermissions('Audit.Update')
  restore(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.auditsService.restore(id, user.tenantId, user.userId);
  }

  // ── Findings ──────────────────────────────────────────────────

  @Get(':auditId/findings')
  @RequirePermissions('Audit.View')
  getFindings(
    @Param('auditId', ParseUUIDPipe) auditId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.auditsService.findFindings(auditId, user.tenantId);
  }

  @Post(':auditId/findings')
  @RequirePermissions('Audit.Update')
  createFinding(
    @Param('auditId', ParseUUIDPipe) auditId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAuditFindingDto,
  ) {
    return this.auditsService.createFinding(auditId, user.tenantId, user.userId, dto);
  }

  @Put(':auditId/findings/:findingId')
  @RequirePermissions('Audit.Update')
  updateFinding(
    @Param('auditId', ParseUUIDPipe) auditId: string,
    @Param('findingId', ParseUUIDPipe) findingId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateAuditFindingDto,
  ) {
    return this.auditsService.updateFinding(auditId, findingId, user.tenantId, user.userId, dto);
  }

  @Delete(':auditId/findings/:findingId')
  @RequirePermissions('Audit.Delete')
  removeFinding(
    @Param('auditId', ParseUUIDPipe) auditId: string,
    @Param('findingId', ParseUUIDPipe) findingId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.auditsService.removeFinding(auditId, findingId, user.tenantId, user.userId);
  }

  @Post(':auditId/findings/:findingId/restore')
  @RequirePermissions('Audit.Update')
  restoreFinding(
    @Param('auditId', ParseUUIDPipe) auditId: string,
    @Param('findingId', ParseUUIDPipe) findingId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.auditsService.restoreFinding(auditId, findingId, user.tenantId, user.userId);
  }
}
