"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeamMembersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const team_member_entity_1 = require("../entities/team-member.entity");
const activity_log_service_1 = require("../../activity-log/activity-log.service");
const interfaces_1 = require("../../common/interfaces");
let TeamMembersService = class TeamMembersService {
    teamMemberRepo;
    activityLogService;
    dataSource;
    constructor(teamMemberRepo, activityLogService, dataSource) {
        this.teamMemberRepo = teamMemberRepo;
        this.activityLogService = activityLogService;
        this.dataSource = dataSource;
    }
    async create(tenantId, userId, dto) {
        return await this.dataSource.transaction(async (transactionalEntityManager) => {
            const existing = await transactionalEntityManager.findOne(team_member_entity_1.TeamMember, {
                where: { email: dto.email, tenantId },
            });
            if (existing) {
                throw new common_1.ConflictException(`A team member with email ${dto.email} already exists.`);
            }
            const count = await transactionalEntityManager.count(team_member_entity_1.TeamMember, { where: { tenantId } });
            const employeeId = `NG-EMP-${String(count + 1).padStart(4, '0')}`;
            const member = transactionalEntityManager.create(team_member_entity_1.TeamMember, {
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
                action: interfaces_1.ActivityEvent.RECORD_CREATED,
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
    async findAll(tenantId, query) {
        const { page, limit, q, department, employmentStatus, isActive } = query;
        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 20;
        const skip = (pageNum - 1) * limitNum;
        const qb = this.teamMemberRepo
            .createQueryBuilder('tm')
            .where('tm.tenantId = :tenantId', { tenantId })
            .andWhere('tm.deletedAt IS NULL');
        if (q) {
            qb.andWhere('(tm.firstName ILIKE :q OR tm.lastName ILIKE :q OR tm.email ILIKE :q OR tm.position ILIKE :q OR tm.department ILIKE :q)', { q: `%${q}%` });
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
    async findOne(id, tenantId) {
        const member = await this.teamMemberRepo.findOne({
            where: { id, tenantId },
        });
        if (!member) {
            throw new common_1.NotFoundException('Team member not found');
        }
        return member;
    }
    async update(id, tenantId, userId, dto) {
        const member = await this.findOne(id, tenantId);
        if (dto.email && dto.email !== member.email) {
            const existing = await this.teamMemberRepo.findOne({
                where: { email: dto.email, tenantId },
            });
            if (existing && existing.id !== id) {
                throw new common_1.ConflictException(`Email ${dto.email} is already in use.`);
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
            action: interfaces_1.ActivityEvent.RECORD_UPDATED,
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
    async remove(id, tenantId, userId, userRoles) {
        const isPrivileged = userRoles.some((r) => ['Admin', 'Founder', 'admin', 'founder'].includes(r));
        if (!isPrivileged) {
            throw new common_1.ForbiddenException('Only Founders and Admins can remove team members.');
        }
        const member = await this.findOne(id, tenantId);
        member.isActive = false;
        await this.teamMemberRepo.save(member);
        await this.activityLogService.logEvent({
            tenantId,
            userId,
            action: interfaces_1.ActivityEvent.RECORD_ARCHIVED,
            targetType: 'team_member',
            targetId: id,
            meta: { name: `${member.firstName} ${member.lastName}` },
        });
    }
    async hardDelete(id, tenantId) {
        const member = await this.findOne(id, tenantId);
        await this.teamMemberRepo.delete(member.id);
    }
    async uploadProfilePhoto(tenantId, memberId, file) {
        const member = await this.findOne(memberId, tenantId);
        const url = `/uploads/profile/${tenantId}/${file.filename}`;
        member.profilePhotoUrl = url;
        const saved = await this.teamMemberRepo.save(member);
        await this.activityLogService.logEvent({
            tenantId,
            userId: saved.updatedBy || '',
            action: interfaces_1.ActivityEvent.RECORD_UPDATED,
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
    async count(tenantId) {
        return this.teamMemberRepo.count({
            where: { tenantId, isActive: true },
        });
    }
    async countAll(tenantId) {
        return this.teamMemberRepo.count({ where: { tenantId } });
    }
    async getDepartments(tenantId) {
        const rows = await this.teamMemberRepo
            .createQueryBuilder('tm')
            .select('DISTINCT tm.department', 'department')
            .where('tm.tenantId = :tenantId', { tenantId })
            .andWhere('tm.deletedAt IS NULL')
            .getRawMany();
        return rows.map((r) => r.department).filter(Boolean).sort();
    }
};
exports.TeamMembersService = TeamMembersService;
exports.TeamMembersService = TeamMembersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(team_member_entity_1.TeamMember)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        activity_log_service_1.ActivityLogService,
        typeorm_2.DataSource])
], TeamMembersService);
//# sourceMappingURL=team-members.service.js.map