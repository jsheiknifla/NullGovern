import {
  Controller, Get, Post, Put, Patch, Delete,
  Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto, UpdateDocumentDto, UpdateDocumentStatusDto, MoveDocumentDto, DocumentQueryDto } from './dto/document.dto';
import { CreateFolderDto, UpdateFolderDto } from './dto/folder.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions, CurrentUser } from '../common/decorators';
import type { AuthenticatedUser } from '../common/interfaces';

@Controller('api/v1/documents')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get('dashboard')
  @RequirePermissions('documents:view')
  getDashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.getDashboardStats(user.tenantId, user.userId);
  }

  @Get('folders/tree')
  @RequirePermissions('documents:view')
  getFolderTree(@CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.getFolderTree(user.tenantId);
  }

  @Get('folders')
  @RequirePermissions('documents:view')
  getFolders(@CurrentUser() user: AuthenticatedUser, @Query('parentId') parentId?: string) {
    return this.documentsService.getFolders(user.tenantId, parentId);
  }

  @Post('folders')
  @RequirePermissions('documents:create')
  createFolder(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateFolderDto) {
    return this.documentsService.createFolder(user.tenantId, user.userId, dto);
  }

  @Put('folders/:id')
  @RequirePermissions('documents:edit')
  updateFolder(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateFolderDto) {
    return this.documentsService.updateFolder(id, user.tenantId, user.userId, dto);
  }

  @Delete('folders/:id')
  @RequirePermissions('documents:delete')
  deleteFolder(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.deleteFolder(id, user.tenantId, user.userId);
  }

  @Get()
  @RequirePermissions('documents:view')
  findAll(@CurrentUser() user: AuthenticatedUser, @Query() query: DocumentQueryDto) {
    return this.documentsService.findAll(user.tenantId, query);
  }

  @Post()
  @RequirePermissions('documents:create')
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateDocumentDto) {
    return this.documentsService.create(user.tenantId, user.userId, dto);
  }

  @Get(':id')
  @RequirePermissions('documents:view')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.findOne(id, user.tenantId, user.userId);
  }

  @Put(':id')
  @RequirePermissions('documents:edit')
  update(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateDocumentDto) {
    return this.documentsService.update(id, user.tenantId, user.userId, dto);
  }

  @Patch(':id/status')
  @RequirePermissions('documents:edit')
  updateStatus(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateDocumentStatusDto) {
    return this.documentsService.updateStatus(id, user.tenantId, user.userId, dto);
  }

  @Patch(':id/move')
  @RequirePermissions('documents:edit')
  move(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: MoveDocumentDto) {
    return this.documentsService.move(id, user.tenantId, user.userId, dto);
  }

  @Post(':id/copy')
  @RequirePermissions('documents:create')
  copy(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.copy(id, user.tenantId, user.userId);
  }

  @Patch(':id/archive')
  @RequirePermissions('documents:edit')
  archive(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.archive(id, user.tenantId, user.userId);
  }

  @Patch(':id/restore')
  @RequirePermissions('documents:edit')
  restore(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.restore(id, user.tenantId, user.userId);
  }

  @Delete(':id')
  @RequirePermissions('documents:delete')
  softDelete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.softDelete(id, user.tenantId, user.userId);
  }

  @Post(':id/download')
  @RequirePermissions('documents:download')
  trackDownload(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.trackDownload(id, user.tenantId, user.userId);
  }

  @Get(':id/versions')
  @RequirePermissions('documents:view')
  getVersions(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.getVersions(id, user.tenantId);
  }

  @Post(':id/versions/:versionId/restore')
  @RequirePermissions('documents:edit')
  restoreVersion(
    @Param('id') id: string,
    @Param('versionId') versionId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.documentsService.restoreVersion(id, versionId, user.tenantId, user.userId);
  }
}
