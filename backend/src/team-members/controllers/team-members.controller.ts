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
  UploadedFile,
} from '@nestjs/common';


import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { TeamMembersService } from '../services/team-members.service';
import {
  CreateTeamMemberDto,
  UpdateTeamMemberDto,
  TeamMemberQueryDto,
} from '../dto/team-member.dto';
import { PermissionsGuard } from '../../common/guards';
import { TenantInterceptor } from '../../common/interceptors';
import { CurrentUser, RequirePermissions } from '../../common/decorators';
import type { AuthenticatedUser } from '../../common/interfaces';

@Controller('api/v1/team-members')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class TeamMembersController {
  constructor(private readonly teamMembersService: TeamMembersService) {}

  @Post()
  @RequirePermissions('team-members:create')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTeamMemberDto,
  ) {
    return this.teamMembersService.create(user.tenantId, user.userId, dto);
  }

  @Get()
  @RequirePermissions('team-members:view')
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: TeamMemberQueryDto,
  ) {
    return this.teamMembersService.findAll(user.tenantId, query);
  }

  @Get('departments')
  @RequirePermissions('team-members:view')
  getDepartments(@CurrentUser() user: AuthenticatedUser) {
    return this.teamMembersService.getDepartments(user.tenantId);
  }

  @Get(':id')
  @RequirePermissions('team-members:view')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.teamMembersService.findOne(id, user.tenantId);
  }

  @Put(':id')
  @RequirePermissions('team-members:edit')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateTeamMemberDto,
  ) {
    return this.teamMembersService.update(id, user.tenantId, user.userId, dto);
  }

  @Delete(':id')
  @RequirePermissions('team-members:delete')
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.teamMembersService.remove(
      id,
      user.tenantId,
      user.userId,
      user.roles,
    );
  }

  // Hard delete endpoint (Founder only)
  @Delete(':id/hard')
  @RequirePermissions('team-members:hard-delete')
  hardDelete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    // Guard ensures only Founder can call
    return this.teamMembersService.hardDelete(id, user.tenantId);
  }

  // Profile photo upload endpoint
  @Post(':id/profile-photo')
  @RequirePermissions('team-members:edit')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const tenantId = (req as any).user?.tenantId;
          const uploadPath = `uploads/profile/${tenantId}`;
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          const filename = `${uuidv4()}${ext}`;
          cb(null, filename);
        },
      }),
      fileFilter: (req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
        const ext = extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) cb(null, true);
        else cb(new Error('Invalid file type'), false);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    }),
  )
  uploadProfilePhoto(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: any,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.teamMembersService.uploadProfilePhoto(user.tenantId, id, file);
  }

  // Dashboard count endpoint
  @Get('dashboard/count')
  @RequirePermissions('team-members:view')
  getDashboardCount(@CurrentUser() user: AuthenticatedUser) {
    return this.teamMembersService.count(user.tenantId);
  }
}

