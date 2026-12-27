import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, DataSource } from 'typeorm';
import { TeamMember } from '../entities/team-member.entity';
import {
  CreateTeamMemberDto,
  UpdateTeamMemberDto,
  TeamMemberQueryDto,
} from '../dto/team-member.dto';
import { ActivityLogService } from '../../activity-log/activity-log.service';
import { ActivityEvent } from '../../common/interfaces';

@Injectable()
export class TeamMembersService {
  constructor(
    @InjectRepository(TeamMember)
    private readonly teamMemberRepo: Repository<TeamMember>,
    private readonly activityLogService: ActivityLogService,
    private readonly dataSource: DataSource,
  ) {}

  async create(
    tenantId: string,
    userId: string,
    dto: CreateTeamMemberDto,
  ): Promise<TeamMember> {
    return await this.dataSource.transaction(async (transactionalEntityManager) => {
      const existing = await transactionalEntityManager.findOne(TeamMember, {
        where: { email: dto.email, tenantId },
      });
      if (existing) {
        throw new ConflictException(
          `A team member with email ${dto.email} already exists.`,
        );
      }

      const count = await transactionalEntityManager.count(TeamMember, { where: { tenantId } });
      const employeeId = `NG-EMP-${String(count + 1).padStart(4, '0')}`;

      const member = transactionalEntityManager.create(TeamMember, {
        ...dto,
        employeeId,
        joiningDate: dto.joiningDate ? new Date(dto.joiningDate) : undefined,
        tenantId,
        createdBy: userId,
        updatedBy: userId,
      });
      const saved = await transactionalEntityManager.save(member);

      await this.activityLogService.logEvent({
        tenantId,
        userId,
        action: ActivityEvent.RECORD_CREATED,
        targetType: 'team_member',
        targetId: saved.id,
        meta: {
          employeeId: saved.employeeId,
          name: `${saved.firstName} ${saved.lastName}`,
          department: saved.department,
          position: saved.position,
        },
      });

      return saved;
    });
  }

  async findAll(
    tenantId: string,
    query: TeamMemberQueryDto,
  ): Promise<{ data: TeamMember[]; total: number; page: number; limit: number; totalPages: number }> {
    const { page, limit, q, department, employmentStatus, isActive } = query;
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 20;
    const skip = (pageNum - 1) * limitNum;

    const qb = this.teamMemberRepo
      .createQueryBuilder('tm')
      .where('tm.tenantId = :tenantId', { tenantId })
      .andWhere('tm.deletedAt IS NULL');

    if (q) {
      qb.andWhere(
        '(tm.firstName ILIKE :q OR tm.lastName ILIKE :q OR tm.email ILIKE :q OR tm.position ILIKE :q OR tm.department ILIKE :q)',
        { q: `%${q}%` },
      );
    }

    if (department) {
      qb.andWhere('tm.department ILIKE :dept', { dept: `%${department}%` });
    }

    if (employmentStatus) {
      qb.andWhere('tm.employmentStatus = :status', { status: employmentStatus });
    }

    if (isActive !== undefined) {
      qb.andWhere('tm.isActive = :isActive', { isActive });
    }

    qb.orderBy('tm.createdAt', 'DESC').skip(skip).take(limitNum);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  async findOne(id: string, tenantId: string): Promise<TeamMember> {
    const member = await this.teamMemberRepo.findOne({
      where: { id, tenantId },
    });
    if (!member) {
      throw new NotFoundException('Team member not found');
    }
    return member;
  }

  async update(
    id: string,
    tenantId: string,
    userId: string,
    dto: UpdateTeamMemberDto,
  ): Promise<TeamMember> {
    const member = await this.findOne(id, tenantId);

    if (dto.email && dto.email !== member.email) {
      const existing = await this.teamMemberRepo.findOne({
        where: { email: dto.email, tenantId },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException(`Email ${dto.email} is already in use.`);
      }
    }

    Object.assign(member, {
      ...dto,
      joiningDate: dto.joiningDate ? new Date(dto.joiningDate) : member.joiningDate,
      updatedBy: userId,
    });

    const saved = await this.teamMemberRepo.save(member);

    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_UPDATED,
      targetType: 'team_member',
      targetId: id,
      meta: {
        employeeId: saved.employeeId,
        name: `${saved.firstName} ${saved.lastName}`,
        department: saved.department,
        position: saved.position,
        changes: Object.keys(dto),
      },
    });

    return saved;
  }

  async remove(
    id: string,
    tenantId: string,
    userId: string,
    userRoles: string[],
  ): Promise<void> {
    const isPrivileged = userRoles.some((r) =>
      ['Admin', 'Founder', 'admin', 'founder'].includes(r),
    );
    if (!isPrivileged) {
      throw new ForbiddenException(
        'Only Founders and Admins can remove team members.',
      );
    }

    const member = await this.findOne(id, tenantId);
    member.isActive = false;
    await this.teamMemberRepo.save(member);

    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_ARCHIVED,
      targetType: 'team_member',
      targetId: id,
      meta: { name: `${member.firstName} ${member.lastName}` },
    });
  }

  async hardDelete(id: string, tenantId: string): Promise<void> {
    const member = await this.findOne(id, tenantId);
    await this.teamMemberRepo.delete(member.id);
  }

  async uploadProfilePhoto(tenantId: string, memberId: string, file: any): Promise<TeamMember> {
    const member = await this.findOne(memberId, tenantId);
    const url = `/uploads/profile/${tenantId}/${file.filename}`;
    member.profilePhotoUrl = url;
    const saved = await this.teamMemberRepo.save(member);

    await this.activityLogService.logEvent({
      tenantId,
      userId: saved.updatedBy || '',
      action: ActivityEvent.RECORD_UPDATED,
      targetType: 'team_member',
      targetId: saved.id,
      meta: {
        employeeId: saved.employeeId,
        name: `${saved.firstName} ${saved.lastName}`,
        department: saved.department,
        position: saved.position,
        profilePhotoUrl: url,
      },
    });

    return saved;
  }

  async count(tenantId: string): Promise<number> {
    return this.teamMemberRepo.count({
      where: { tenantId, isActive: true },
    });
  }

  async countAll(tenantId: string): Promise<number> {
    return this.teamMemberRepo.count({ where: { tenantId } });
  }

  async getDepartments(tenantId: string): Promise<string[]> {
    const rows = await this.teamMemberRepo
      .createQueryBuilder('tm')
      .select('DISTINCT tm.department', 'department')
      .where('tm.tenantId = :tenantId', { tenantId })
      .andWhere('tm.deletedAt IS NULL')
      .getRawMany();
    return rows.map((r) => r.department).filter(Boolean).sort();
  }
}
