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
exports.AuditsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const audit_entity_1 = require("../entities/audit.entity");
const audit_finding_entity_1 = require("../entities/audit-finding.entity");
const activity_log_service_1 = require("../../activity-log/activity-log.service");
const numbering_service_1 = require("../../numbering/numbering.service");
const documents_service_1 = require("../../documents/documents.service");
const interfaces_1 = require("../../common/interfaces");
const VALID_STATUS_TRANSITIONS = {
    [audit_entity_1.AuditStatus.DRAFT]: [audit_entity_1.AuditStatus.PLANNED, audit_entity_1.AuditStatus.CANCELLED],
    [audit_entity_1.AuditStatus.PLANNED]: [audit_entity_1.AuditStatus.IN_PROGRESS, audit_entity_1.AuditStatus.SCHEDULED, audit_entity_1.AuditStatus.DRAFT, audit_entity_1.AuditStatus.CANCELLED],
    [audit_entity_1.AuditStatus.SCHEDULED]: [audit_entity_1.AuditStatus.IN_PROGRESS, audit_entity_1.AuditStatus.PLANNED, audit_entity_1.AuditStatus.CANCELLED],
    [audit_entity_1.AuditStatus.IN_PROGRESS]: [audit_entity_1.AuditStatus.REVIEW, audit_entity_1.AuditStatus.ON_HOLD, audit_entity_1.AuditStatus.CANCELLED],
    [audit_entity_1.AuditStatus.ON_HOLD]: [audit_entity_1.AuditStatus.IN_PROGRESS, audit_entity_1.AuditStatus.CANCELLED],
    [audit_entity_1.AuditStatus.REVIEW]: [audit_entity_1.AuditStatus.COMPLETED, audit_entity_1.AuditStatus.IN_PROGRESS, audit_entity_1.AuditStatus.CANCELLED],
    [audit_entity_1.AuditStatus.COMPLETED]: [audit_entity_1.AuditStatus.CLOSED, audit_entity_1.AuditStatus.REVIEW],
    [audit_entity_1.AuditStatus.CLOSED]: [],
    [audit_entity_1.AuditStatus.CANCELLED]: [audit_entity_1.AuditStatus.DRAFT],
};
const ALLOWED_SORT_FIELDS = [
    'createdAt',
    'updatedAt',
    'auditNumber',
    'title',
    'status',
    'priority',
    'startDate',
    'endDate',
    'overallScore',
    'findingsCount',
];
let AuditsService = class AuditsService {
    auditRepo;
    findingRepo;
    activityLogService;
    numberingService;
    documentsService;
    constructor(auditRepo, findingRepo, activityLogService, numberingService, documentsService) {
        this.auditRepo = auditRepo;
        this.findingRepo = findingRepo;
        this.activityLogService = activityLogService;
        this.numberingService = numberingService;
        this.documentsService = documentsService;
    }
    async create(tenantId, userId, dto) {
        if (dto.startDate && dto.endDate && new Date(dto.endDate) < new Date(dto.startDate)) {
            throw new common_1.BadRequestException('End date cannot be earlier than start date');
        }
        const auditNumber = await this.numberingService.generateNextNumber(tenantId, 'AUD');
        const { startDate, endDate, completionDate, ...rest } = dto;
        const audit = this.auditRepo.create({
            ...rest,
            auditNumber,
            tenantId,
            status: dto.status || audit_entity_1.AuditStatus.PLANNED,
            priority: dto.priority || audit_entity_1.AuditPriority.MEDIUM,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
            completionDate: completionDate ? new Date(completionDate) : undefined,
            overallScore: dto.overallScore ?? 100.0,
            createdBy: userId,
            updatedBy: userId,
            findingsCount: 0,
        });
        const saved = await this.auditRepo.save(audit);
        await this.activityLogService.logEvent({
            tenantId,
            userId,
            action: interfaces_1.ActivityEvent.RECORD_CREATED,
            targetType: 'audit',
            targetId: saved.id,
            meta: {
                auditNumber: saved.auditNumber,
                title: saved.title,
                auditType: saved.auditType,
                status: saved.status,
            },
        });
        return saved;
    }
    async findAll(tenantId, query) {
        const { q, status, auditType, priority, department, departmentId, startDateFrom, startDateTo, page, limit, sortBy, sortOrder, } = query;
        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 20;
        const skip = (pageNum - 1) * limitNum;
        const order = sortOrder === 'ASC' ? 'ASC' : 'DESC';
        const orderField = sortBy && ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
        const qb = this.auditRepo
            .createQueryBuilder('audit')
            .where('audit.tenantId = :tenantId', { tenantId })
            .andWhere('audit.deletedAt IS NULL');
        if (q) {
            const sanitizedQ = q.replace(/[%_]/g, '\\$&');
            qb.andWhere('(audit.title ILIKE :q OR audit.auditNumber ILIKE :q OR audit.departmentId ILIKE :q OR audit.description ILIKE :q)', { q: `%${sanitizedQ}%` });
        }
        if (status) {
            qb.andWhere('audit.status = :status', { status });
        }
        if (auditType) {
            qb.andWhere('audit.auditType = :auditType', { auditType });
        }
        if (priority) {
            qb.andWhere('audit.priority = :priority', { priority });
        }
        const deptFilter = departmentId || department;
        if (deptFilter) {
            qb.andWhere('audit.departmentId ILIKE :dept', { dept: `%${deptFilter}%` });
        }
        const fromDate = startDateFrom || query.startDate;
        if (fromDate) {
            qb.andWhere('audit.startDate >= :from', { from: new Date(fromDate) });
        }
        const toDate = startDateTo || query.endDate;
        if (toDate) {
            qb.andWhere('audit.startDate <= :to', { to: new Date(toDate) });
        }
        qb.orderBy(`audit.${orderField}`, order).skip(skip).take(limitNum);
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
        const audit = await this.auditRepo.findOne({
            where: { id, tenantId },
            relations: ['findings'],
        });
        if (!audit)
            throw new common_1.NotFoundException('Audit not found');
        return audit;
    }
    async update(id, tenantId, userId, dto) {
        const audit = await this.findOne(id, tenantId);
        if (dto.version !== undefined && audit.version !== dto.version) {
            throw new common_1.ConflictException(`Record version mismatch. Current version is ${audit.version}, received ${dto.version}. Please refresh and try again.`);
        }
        const newStart = dto.startDate ? new Date(dto.startDate) : audit.startDate;
        const newEnd = dto.endDate ? new Date(dto.endDate) : audit.endDate;
        if (newStart && newEnd && newEnd < newStart) {
            throw new common_1.BadRequestException('End date cannot be earlier than start date');
        }
        const isStatusChanged = dto.status && dto.status !== audit.status;
        const oldStatus = audit.status;
        if (isStatusChanged) {
            const allowedNext = VALID_STATUS_TRANSITIONS[audit.status] || [];
            if (!allowedNext.includes(dto.status)) {
                throw new common_1.BadRequestException(`Invalid status transition from '${audit.status}' to '${dto.status}'. Allowed transitions: ${allowedNext.length > 0 ? allowedNext.join(', ') : 'None (Terminal state)'}`);
            }
        }
        const { startDate, endDate, completionDate, version, ...rest } = dto;
        const updateData = {
            ...rest,
            updatedBy: userId,
        };
        if (startDate)
            updateData.startDate = new Date(startDate);
        if (endDate)
            updateData.endDate = new Date(endDate);
        if (completionDate)
            updateData.completionDate = new Date(completionDate);
        if (isStatusChanged && dto.status === audit_entity_1.AuditStatus.COMPLETED && !updateData.completionDate) {
            updateData.completionDate = new Date();
        }
        Object.assign(audit, updateData);
        let saved;
        try {
            saved = await this.auditRepo.save(audit);
        }
        catch (err) {
            if (err.name === 'OptimisticLockVersionMismatchError') {
                throw new common_1.ConflictException('Concurrent edit detected. Please refresh the record and re-apply changes.');
            }
            throw err;
        }
        if (isStatusChanged) {
            await this.activityLogService.logEvent({
                tenantId,
                userId,
                action: interfaces_1.ActivityEvent.STATUS_CHANGED,
                targetType: 'audit',
                targetId: id,
                meta: {
                    auditNumber: saved.auditNumber,
                    title: saved.title,
                    oldValue: oldStatus,
                    newValue: saved.status,
                    action: 'Audit Status Changed',
                },
            });
        }
        else {
            await this.activityLogService.logEvent({
                tenantId,
                userId,
                action: interfaces_1.ActivityEvent.RECORD_UPDATED,
                targetType: 'audit',
                targetId: id,
                meta: {
                    auditNumber: saved.auditNumber,
                    title: saved.title,
                    changes: Object.keys(dto),
                    oldValue: { status: oldStatus },
                    newValue: { status: saved.status },
                },
            });
        }
        return saved;
    }
    async remove(id, tenantId, userId) {
        const audit = await this.findOne(id, tenantId);
        audit.deletedBy = userId;
        await this.auditRepo.save(audit);
        await this.auditRepo.softRemove(audit);
        await this.findingRepo.createQueryBuilder()
            .update(audit_finding_entity_1.AuditFinding)
            .set({ deletedAt: new Date(), deletedBy: userId })
            .where('auditId = :id AND tenantId = :tenantId AND deletedAt IS NULL', { id, tenantId })
            .execute();
        await this.activityLogService.logEvent({
            tenantId,
            userId,
            action: interfaces_1.ActivityEvent.RECORD_ARCHIVED,
            targetType: 'audit',
            targetId: id,
            meta: {
                auditNumber: audit.auditNumber,
                title: audit.title,
                deletedBy: userId,
                action: 'Audit Soft Deleted',
            },
        });
    }
    async restore(id, tenantId, userId) {
        const audit = await this.auditRepo.findOne({
            where: { id, tenantId },
            withDeleted: true,
        });
        if (!audit)
            throw new common_1.NotFoundException('Audit not found');
        if (!audit.deletedAt)
            throw new common_1.BadRequestException('Audit is not deleted');
        await this.auditRepo.recover(audit);
        audit.deletedBy = undefined;
        const restored = await this.auditRepo.save(audit);
        const softDeletedFindings = await this.findingRepo.find({
            where: { auditId: id, tenantId },
            withDeleted: true,
        });
        for (const f of softDeletedFindings) {
            if (f.deletedAt) {
                await this.findingRepo.recover(f);
                f.deletedBy = undefined;
                await this.findingRepo.save(f);
            }
        }
        await this.recalculateAuditScoreAndFindingsCount(id, tenantId);
        await this.activityLogService.logEvent({
            tenantId,
            userId,
            action: interfaces_1.ActivityEvent.RECORD_RESTORED,
            targetType: 'audit',
            targetId: id,
            meta: {
                auditNumber: restored.auditNumber,
                title: restored.title,
                restoredBy: userId,
                action: 'Audit Restored',
            },
        });
        return restored;
    }
    async exportAuditsCsv(tenantId, userId, query) {
        const { data } = await this.findAll(tenantId, { ...query, page: '1', limit: '10000' });
        const escapeCsv = (val) => {
            if (val === null || val === undefined)
                return '""';
            let str = String(val).replace(/"/g, '""');
            if (/^[=+\-@\t\r]/.test(str)) {
                str = "'" + str;
            }
            return `"${str}"`;
        };
        const headers = [
            'Audit Number',
            'Title',
            'Type',
            'Department',
            'Priority',
            'Status',
            'Start Date',
            'End Date',
            'Overall Score (%)',
            'Findings Count',
            'Created At',
        ];
        const rows = data.map((a) => [
            escapeCsv(a.auditNumber),
            escapeCsv(a.title),
            escapeCsv(a.auditType),
            escapeCsv(a.departmentId || 'N/A'),
            escapeCsv(a.priority),
            escapeCsv(a.status),
            escapeCsv(a.startDate ? new Date(a.startDate).toISOString().split('T')[0] : ''),
            escapeCsv(a.endDate ? new Date(a.endDate).toISOString().split('T')[0] : ''),
            escapeCsv(a.overallScore ?? ''),
            escapeCsv(a.findingsCount ?? 0),
            escapeCsv(a.createdAt ? new Date(a.createdAt).toISOString().split('T')[0] : ''),
        ]);
        await this.activityLogService.logEvent({
            tenantId,
            userId,
            action: interfaces_1.ActivityEvent.RECORD_CREATED,
            targetType: 'audit_export',
            targetId: tenantId,
            meta: {
                exportedCount: data.length,
                queryFilters: query,
                action: 'Exported Audits CSV',
            },
        });
        return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    }
    async getDashboardStats(tenantId) {
        const now = new Date();
        const [totalAudits, completedAudits, criticalFindings, overdueFindings] = await Promise.all([
            this.auditRepo.count({ where: { tenantId } }),
            this.auditRepo.count({ where: { tenantId, status: audit_entity_1.AuditStatus.COMPLETED } }),
            this.findingRepo.count({
                where: {
                    tenantId,
                    severity: audit_finding_entity_1.FindingSeverity.CRITICAL,
                    status: audit_finding_entity_1.FindingStatus.OPEN,
                    deletedAt: (0, typeorm_2.IsNull)(),
                },
            }),
            this.findingRepo
                .createQueryBuilder('f')
                .where('f.tenantId = :tenantId', { tenantId })
                .andWhere('f.dueDate < :now', { now })
                .andWhere('f.status NOT IN (:...closed)', {
                closed: [audit_finding_entity_1.FindingStatus.RESOLVED, audit_finding_entity_1.FindingStatus.CLOSED],
            })
                .andWhere('f.deletedAt IS NULL')
                .getCount(),
        ]);
        const openAudits = await this.auditRepo
            .createQueryBuilder('a')
            .where('a.tenantId = :tenantId', { tenantId })
            .andWhere('a.status NOT IN (:...closed)', {
            closed: [audit_entity_1.AuditStatus.COMPLETED, audit_entity_1.AuditStatus.CLOSED, audit_entity_1.AuditStatus.CANCELLED],
        })
            .andWhere('a.deletedAt IS NULL')
            .getCount();
        const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const upcomingAudits = await this.auditRepo
            .createQueryBuilder('a')
            .where('a.tenantId = :tenantId', { tenantId })
            .andWhere('a.status IN (:...statuses)', {
            statuses: [audit_entity_1.AuditStatus.PLANNED, audit_entity_1.AuditStatus.SCHEDULED],
        })
            .andWhere('a.startDate BETWEEN :now AND :in30Days', { now, in30Days })
            .andWhere('a.deletedAt IS NULL')
            .getCount();
        return {
            totalAudits,
            openAudits,
            completedAudits,
            criticalFindings,
            upcomingAudits,
            overdueFindings,
        };
    }
    async count(tenantId) {
        return this.auditRepo.count({ where: { tenantId } });
    }
    async countActive(tenantId) {
        return this.auditRepo
            .createQueryBuilder('a')
            .where('a.tenantId = :tenantId', { tenantId })
            .andWhere('a.status NOT IN (:...closed)', {
            closed: [audit_entity_1.AuditStatus.COMPLETED, audit_entity_1.AuditStatus.CLOSED, audit_entity_1.AuditStatus.CANCELLED],
        })
            .andWhere('a.deletedAt IS NULL')
            .getCount();
    }
    async findAll_legacy(tenantId) {
        return this.auditRepo.find({
            where: { tenantId },
            order: { createdAt: 'DESC' },
        });
    }
    async recalculateAuditScoreAndFindingsCount(auditId, tenantId) {
        const activeFindings = await this.findingRepo.find({
            where: { auditId, tenantId, deletedAt: (0, typeorm_2.IsNull)() },
        });
        const findingsCount = activeFindings.length;
        let scoreDeductions = 0;
        for (const finding of activeFindings) {
            if (finding.status === audit_finding_entity_1.FindingStatus.OPEN ||
                finding.status === audit_finding_entity_1.FindingStatus.IN_PROGRESS) {
                switch (finding.severity) {
                    case audit_finding_entity_1.FindingSeverity.CRITICAL:
                        scoreDeductions += 25;
                        break;
                    case audit_finding_entity_1.FindingSeverity.HIGH:
                        scoreDeductions += 15;
                        break;
                    case audit_finding_entity_1.FindingSeverity.MEDIUM:
                        scoreDeductions += 10;
                        break;
                    case audit_finding_entity_1.FindingSeverity.LOW:
                        scoreDeductions += 5;
                        break;
                }
            }
        }
        const overallScore = Math.max(0, 100 - scoreDeductions);
        await this.auditRepo.update({ id: auditId, tenantId }, { findingsCount, overallScore });
        return overallScore;
    }
    async findFindings(auditId, tenantId) {
        await this.findOne(auditId, tenantId);
        return this.findingRepo.find({
            where: { auditId, tenantId },
            order: { createdAt: 'DESC' },
        });
    }
    async createFinding(auditId, tenantId, userId, dto) {
        const audit = await this.findOne(auditId, tenantId);
        if (dto.evidenceDocumentIds && dto.evidenceDocumentIds.length > 0) {
            const docsExist = await this.documentsService.validateDocumentsExist(tenantId, dto.evidenceDocumentIds);
            if (!docsExist) {
                throw new common_1.BadRequestException('One or more evidenceDocumentIds are invalid or do not exist');
            }
        }
        const { dueDate, ...findingRest } = dto;
        const finding = this.findingRepo.create({
            ...findingRest,
            auditId,
            tenantId,
            status: dto.status || audit_finding_entity_1.FindingStatus.OPEN,
            dueDate: dueDate ? new Date(dueDate) : undefined,
            createdBy: userId,
            updatedBy: userId,
        });
        const saved = await this.findingRepo.save(finding);
        await this.recalculateAuditScoreAndFindingsCount(auditId, tenantId);
        await this.activityLogService.logEvent({
            tenantId,
            userId,
            action: interfaces_1.ActivityEvent.RECORD_CREATED,
            targetType: 'audit_finding',
            targetId: saved.id,
            meta: {
                auditId,
                auditNumber: audit.auditNumber,
                title: saved.title,
                severity: saved.severity,
                status: saved.status,
                action: 'Finding Added to Audit',
            },
        });
        return saved;
    }
    async updateFinding(auditId, findingId, tenantId, userId, dto) {
        const audit = await this.findOne(auditId, tenantId);
        const finding = await this.findingRepo.findOne({
            where: { id: findingId, auditId, tenantId },
        });
        if (!finding)
            throw new common_1.NotFoundException('Finding not found');
        if (dto.version !== undefined && finding.version !== dto.version) {
            throw new common_1.ConflictException(`Finding version mismatch. Current version is ${finding.version}, received ${dto.version}. Please refresh and try again.`);
        }
        if (dto.evidenceDocumentIds && dto.evidenceDocumentIds.length > 0) {
            const docsExist = await this.documentsService.validateDocumentsExist(tenantId, dto.evidenceDocumentIds);
            if (!docsExist) {
                throw new common_1.BadRequestException('One or more evidenceDocumentIds are invalid or do not exist');
            }
        }
        const oldStatus = finding.status;
        const oldSeverity = finding.severity;
        const isStatusChanged = dto.status && dto.status !== oldStatus;
        const { dueDate, version, ...findingRest } = dto;
        Object.assign(finding, {
            ...findingRest,
            dueDate: dueDate ? new Date(dueDate) : finding.dueDate,
            updatedBy: userId,
        });
        let saved;
        try {
            saved = await this.findingRepo.save(finding);
        }
        catch (err) {
            if (err.name === 'OptimisticLockVersionMismatchError') {
                throw new common_1.ConflictException('Concurrent edit on finding detected. Please refresh and try again.');
            }
            throw err;
        }
        await this.recalculateAuditScoreAndFindingsCount(auditId, tenantId);
        const action = isStatusChanged
            ? interfaces_1.ActivityEvent.STATUS_CHANGED
            : interfaces_1.ActivityEvent.RECORD_UPDATED;
        await this.activityLogService.logEvent({
            tenantId,
            userId,
            action,
            targetType: 'audit_finding',
            targetId: findingId,
            meta: {
                auditId,
                auditNumber: audit.auditNumber,
                title: saved.title,
                oldValue: { status: oldStatus, severity: oldSeverity },
                newValue: { status: saved.status, severity: saved.severity },
                changes: Object.keys(dto),
                action: isStatusChanged ? 'Finding Status Changed' : 'Finding Updated',
            },
        });
        return saved;
    }
    async removeFinding(auditId, findingId, tenantId, userId) {
        const audit = await this.findOne(auditId, tenantId);
        const finding = await this.findingRepo.findOne({
            where: { id: findingId, auditId, tenantId },
        });
        if (!finding)
            throw new common_1.NotFoundException('Finding not found');
        finding.deletedBy = userId;
        await this.findingRepo.save(finding);
        await this.findingRepo.softRemove(finding);
        await this.recalculateAuditScoreAndFindingsCount(auditId, tenantId);
        await this.activityLogService.logEvent({
            tenantId,
            userId,
            action: interfaces_1.ActivityEvent.RECORD_ARCHIVED,
            targetType: 'audit_finding',
            targetId: findingId,
            meta: {
                auditId,
                auditNumber: audit.auditNumber,
                title: finding.title,
                deletedBy: userId,
                action: 'Finding Soft Deleted',
            },
        });
    }
    async restoreFinding(auditId, findingId, tenantId, userId) {
        const audit = await this.findOne(auditId, tenantId);
        const finding = await this.findingRepo.findOne({
            where: { id: findingId, auditId, tenantId },
            withDeleted: true,
        });
        if (!finding)
            throw new common_1.NotFoundException('Finding not found');
        if (!finding.deletedAt)
            throw new common_1.BadRequestException('Finding is not deleted');
        await this.findingRepo.recover(finding);
        finding.deletedBy = undefined;
        const restored = await this.findingRepo.save(finding);
        await this.recalculateAuditScoreAndFindingsCount(auditId, tenantId);
        await this.activityLogService.logEvent({
            tenantId,
            userId,
            action: interfaces_1.ActivityEvent.RECORD_RESTORED,
            targetType: 'audit_finding',
            targetId: findingId,
            meta: {
                auditId,
                auditNumber: audit.auditNumber,
                title: restored.title,
                restoredBy: userId,
                action: 'Finding Restored',
            },
        });
        return restored;
    }
};
exports.AuditsService = AuditsService;
exports.AuditsService = AuditsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(audit_entity_1.Audit)),
    __param(1, (0, typeorm_1.InjectRepository)(audit_finding_entity_1.AuditFinding)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        activity_log_service_1.ActivityLogService,
        numbering_service_1.NumberingService,
        documents_service_1.DocumentsService])
], AuditsService);
//# sourceMappingURL=audits.service.js.map