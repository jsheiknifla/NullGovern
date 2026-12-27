import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Audit, AuditStatus, AuditPriority } from '../entities/audit.entity';
import { AuditFinding, FindingStatus, FindingSeverity } from '../entities/audit-finding.entity';
import { CreateAuditDto, UpdateAuditDto, AuditQueryDto } from '../dto/audit.dto';
import { CreateAuditFindingDto, UpdateAuditFindingDto } from '../dto/audit-finding.dto';
import { ActivityLogService } from '../../activity-log/activity-log.service';
import { NumberingService } from '../../numbering/numbering.service';
import { DocumentsService } from '../../documents/documents.service';
import { ActivityEvent } from '../../common/interfaces';

const VALID_STATUS_TRANSITIONS: Record<AuditStatus, AuditStatus[]> = {
  [AuditStatus.DRAFT]: [AuditStatus.PLANNED, AuditStatus.CANCELLED],
  [AuditStatus.PLANNED]: [AuditStatus.IN_PROGRESS, AuditStatus.SCHEDULED, AuditStatus.DRAFT, AuditStatus.CANCELLED],
  [AuditStatus.SCHEDULED]: [AuditStatus.IN_PROGRESS, AuditStatus.PLANNED, AuditStatus.CANCELLED],
  [AuditStatus.IN_PROGRESS]: [AuditStatus.REVIEW, AuditStatus.ON_HOLD, AuditStatus.CANCELLED],
  [AuditStatus.ON_HOLD]: [AuditStatus.IN_PROGRESS, AuditStatus.CANCELLED],
  [AuditStatus.REVIEW]: [AuditStatus.COMPLETED, AuditStatus.IN_PROGRESS, AuditStatus.CANCELLED],
  [AuditStatus.COMPLETED]: [AuditStatus.CLOSED, AuditStatus.REVIEW],
  [AuditStatus.CLOSED]: [], // terminal state
  [AuditStatus.CANCELLED]: [AuditStatus.DRAFT], // reactivate to draft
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

@Injectable()
export class AuditsService {
  constructor(
    @InjectRepository(Audit)
    private readonly auditRepo: Repository<Audit>,
    @InjectRepository(AuditFinding)
    private readonly findingRepo: Repository<AuditFinding>,
    private readonly activityLogService: ActivityLogService,
    private readonly numberingService: NumberingService,
    private readonly documentsService: DocumentsService,
  ) {}

  // ── Audits CRUD & Workflow ─────────────────────────────────────

  async create(tenantId: string, userId: string, dto: CreateAuditDto): Promise<Audit> {
    if (dto.startDate && dto.endDate && new Date(dto.endDate) < new Date(dto.startDate)) {
      throw new BadRequestException('End date cannot be earlier than start date');
    }

    const auditNumber = await this.numberingService.generateNextNumber(tenantId, 'AUD');

    const { startDate, endDate, completionDate, ...rest } = dto;
    const audit = this.auditRepo.create({
      ...rest,
      auditNumber,
      tenantId,
      status: dto.status || AuditStatus.PLANNED,
      priority: dto.priority || AuditPriority.MEDIUM,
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
      action: ActivityEvent.RECORD_CREATED,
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

  async findAll(
    tenantId: string,
    query: AuditQueryDto,
  ): Promise<{
    data: Audit[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      q,
      status,
      auditType,
      priority,
      department,
      departmentId,
      startDateFrom,
      startDateTo,
      page,
      limit,
      sortBy,
      sortOrder,
    } = query;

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
      qb.andWhere(
        '(audit.title ILIKE :q OR audit.auditNumber ILIKE :q OR audit.departmentId ILIKE :q OR audit.description ILIKE :q)',
        { q: `%${sanitizedQ}%` },
      );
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

  async findOne(id: string, tenantId: string): Promise<Audit> {
    const audit = await this.auditRepo.findOne({
      where: { id, tenantId },
      relations: ['findings'],
    });
    if (!audit) throw new NotFoundException('Audit not found');
    return audit;
  }

  async update(
    id: string,
    tenantId: string,
    userId: string,
    dto: UpdateAuditDto,
  ): Promise<Audit> {
    const audit = await this.findOne(id, tenantId);

    // Optimistic locking check
    if (dto.version !== undefined && audit.version !== dto.version) {
      throw new ConflictException(
        `Record version mismatch. Current version is ${audit.version}, received ${dto.version}. Please refresh and try again.`,
      );
    }

    // Date range validation
    const newStart = dto.startDate ? new Date(dto.startDate) : audit.startDate;
    const newEnd = dto.endDate ? new Date(dto.endDate) : audit.endDate;
    if (newStart && newEnd && newEnd < newStart) {
      throw new BadRequestException('End date cannot be earlier than start date');
    }

    // Status workflow transition validation
    const isStatusChanged = dto.status && dto.status !== audit.status;
    const oldStatus = audit.status;

    if (isStatusChanged) {
      const allowedNext = VALID_STATUS_TRANSITIONS[audit.status] || [];
      if (!allowedNext.includes(dto.status!)) {
        throw new BadRequestException(
          `Invalid status transition from '${audit.status}' to '${dto.status}'. Allowed transitions: ${
            allowedNext.length > 0 ? allowedNext.join(', ') : 'None (Terminal state)'
          }`,
        );
      }
    }

    const { startDate, endDate, completionDate, version, ...rest } = dto;
    const updateData: Partial<Audit> = {
      ...rest,
      updatedBy: userId,
    } as any;

    if (startDate) updateData.startDate = new Date(startDate);
    if (endDate) updateData.endDate = new Date(endDate);
    if (completionDate) updateData.completionDate = new Date(completionDate);

    // Auto set completionDate when moving to Completed
    if (isStatusChanged && dto.status === AuditStatus.COMPLETED && !updateData.completionDate) {
      updateData.completionDate = new Date();
    }

    Object.assign(audit, updateData);

    let saved: Audit;
    try {
      saved = await this.auditRepo.save(audit);
    } catch (err: any) {
      if (err.name === 'OptimisticLockVersionMismatchError') {
        throw new ConflictException('Concurrent edit detected. Please refresh the record and re-apply changes.');
      }
      throw err;
    }

    // Log Activity
    if (isStatusChanged) {
      await this.activityLogService.logEvent({
        tenantId,
        userId,
        action: ActivityEvent.STATUS_CHANGED,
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
    } else {
      await this.activityLogService.logEvent({
        tenantId,
        userId,
        action: ActivityEvent.RECORD_UPDATED,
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

  async remove(id: string, tenantId: string, userId: string): Promise<void> {
    const audit = await this.findOne(id, tenantId);

    // Soft delete audit and set deletedBy
    audit.deletedBy = userId;
    await this.auditRepo.save(audit);
    await this.auditRepo.softRemove(audit);

    // Soft delete child findings
    await this.findingRepo.createQueryBuilder()
      .update(AuditFinding)
      .set({ deletedAt: new Date(), deletedBy: userId })
      .where('auditId = :id AND tenantId = :tenantId AND deletedAt IS NULL', { id, tenantId })
      .execute();

    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_ARCHIVED,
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

  async restore(id: string, tenantId: string, userId: string): Promise<Audit> {
    const audit = await this.auditRepo.findOne({
      where: { id, tenantId },
      withDeleted: true,
    });

    if (!audit) throw new NotFoundException('Audit not found');
    if (!audit.deletedAt) throw new BadRequestException('Audit is not deleted');

    await this.auditRepo.recover(audit);
    audit.deletedBy = undefined;
    const restored = await this.auditRepo.save(audit);

    // Recover child findings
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
      action: ActivityEvent.RECORD_RESTORED,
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

  async exportAuditsCsv(tenantId: string, userId: string, query: AuditQueryDto): Promise<string> {
    const { data } = await this.findAll(tenantId, { ...query, page: '1', limit: '10000' });

    // CSV Formula Injection & Special character escaping
    const escapeCsv = (val: any) => {
      if (val === null || val === undefined) return '""';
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

    // Log Activity for Export
    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_CREATED,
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

  // ── Dashboard Stats ────────────────────────────────────────────

  async getDashboardStats(tenantId: string): Promise<{
    totalAudits: number;
    openAudits: number;
    completedAudits: number;
    criticalFindings: number;
    upcomingAudits: number;
    overdueFindings: number;
  }> {
    const now = new Date();

    const [totalAudits, completedAudits, criticalFindings, overdueFindings] =
      await Promise.all([
        this.auditRepo.count({ where: { tenantId } }),
        this.auditRepo.count({ where: { tenantId, status: AuditStatus.COMPLETED } }),
        this.findingRepo.count({
          where: {
            tenantId,
            severity: FindingSeverity.CRITICAL,
            status: FindingStatus.OPEN,
            deletedAt: IsNull(),
          },
        }),
        this.findingRepo
          .createQueryBuilder('f')
          .where('f.tenantId = :tenantId', { tenantId })
          .andWhere('f.dueDate < :now', { now })
          .andWhere('f.status NOT IN (:...closed)', {
            closed: [FindingStatus.RESOLVED, FindingStatus.CLOSED],
          })
          .andWhere('f.deletedAt IS NULL')
          .getCount(),
      ]);

    const openAudits = await this.auditRepo
      .createQueryBuilder('a')
      .where('a.tenantId = :tenantId', { tenantId })
      .andWhere('a.status NOT IN (:...closed)', {
        closed: [AuditStatus.COMPLETED, AuditStatus.CLOSED, AuditStatus.CANCELLED],
      })
      .andWhere('a.deletedAt IS NULL')
      .getCount();

    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const upcomingAudits = await this.auditRepo
      .createQueryBuilder('a')
      .where('a.tenantId = :tenantId', { tenantId })
      .andWhere('a.status IN (:...statuses)', {
        statuses: [AuditStatus.PLANNED, AuditStatus.SCHEDULED],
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

  async count(tenantId: string): Promise<number> {
    return this.auditRepo.count({ where: { tenantId } });
  }

  async countActive(tenantId: string): Promise<number> {
    return this.auditRepo
      .createQueryBuilder('a')
      .where('a.tenantId = :tenantId', { tenantId })
      .andWhere('a.status NOT IN (:...closed)', {
        closed: [AuditStatus.COMPLETED, AuditStatus.CLOSED, AuditStatus.CANCELLED],
      })
      .andWhere('a.deletedAt IS NULL')
      .getCount();
  }

  async findAll_legacy(tenantId: string): Promise<Audit[]> {
    return this.auditRepo.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });
  }

  // ── Score & Findings Sync Helper ────────────────────────────────

  private async recalculateAuditScoreAndFindingsCount(
    auditId: string,
    tenantId: string,
  ): Promise<number> {
    const activeFindings = await this.findingRepo.find({
      where: { auditId, tenantId, deletedAt: IsNull() },
    });

    const findingsCount = activeFindings.length;
    let scoreDeductions = 0;

    for (const finding of activeFindings) {
      if (
        finding.status === FindingStatus.OPEN ||
        finding.status === FindingStatus.IN_PROGRESS
      ) {
        switch (finding.severity) {
          case FindingSeverity.CRITICAL:
            scoreDeductions += 25;
            break;
          case FindingSeverity.HIGH:
            scoreDeductions += 15;
            break;
          case FindingSeverity.MEDIUM:
            scoreDeductions += 10;
            break;
          case FindingSeverity.LOW:
            scoreDeductions += 5;
            break;
        }
      }
    }

    const overallScore = Math.max(0, 100 - scoreDeductions);

    await this.auditRepo.update(
      { id: auditId, tenantId },
      { findingsCount, overallScore },
    );

    return overallScore;
  }

  // ── Findings CRUD ──────────────────────────────────────────────

  async findFindings(auditId: string, tenantId: string): Promise<AuditFinding[]> {
    await this.findOne(auditId, tenantId);
    return this.findingRepo.find({
      where: { auditId, tenantId },
      order: { createdAt: 'DESC' },
    });
  }

  async createFinding(
    auditId: string,
    tenantId: string,
    userId: string,
    dto: CreateAuditFindingDto,
  ): Promise<AuditFinding> {
    const audit = await this.findOne(auditId, tenantId);

    if (dto.evidenceDocumentIds && dto.evidenceDocumentIds.length > 0) {
      const docsExist = await this.documentsService.validateDocumentsExist(
        tenantId,
        dto.evidenceDocumentIds,
      );
      if (!docsExist) {
        throw new BadRequestException('One or more evidenceDocumentIds are invalid or do not exist');
      }
    }

    const { dueDate, ...findingRest } = dto;
    const finding = this.findingRepo.create({
      ...findingRest,
      auditId,
      tenantId,
      status: dto.status || FindingStatus.OPEN,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      createdBy: userId,
      updatedBy: userId,
    });

    const saved = await this.findingRepo.save(finding);

    // Sync score & findings count
    await this.recalculateAuditScoreAndFindingsCount(auditId, tenantId);

    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_CREATED,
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

  async updateFinding(
    auditId: string,
    findingId: string,
    tenantId: string,
    userId: string,
    dto: UpdateAuditFindingDto,
  ): Promise<AuditFinding> {
    const audit = await this.findOne(auditId, tenantId);

    const finding = await this.findingRepo.findOne({
      where: { id: findingId, auditId, tenantId },
    });
    if (!finding) throw new NotFoundException('Finding not found');

    // Optimistic locking check
    if (dto.version !== undefined && finding.version !== dto.version) {
      throw new ConflictException(
        `Finding version mismatch. Current version is ${finding.version}, received ${dto.version}. Please refresh and try again.`,
      );
    }

    if (dto.evidenceDocumentIds && dto.evidenceDocumentIds.length > 0) {
      const docsExist = await this.documentsService.validateDocumentsExist(
        tenantId,
        dto.evidenceDocumentIds,
      );
      if (!docsExist) {
        throw new BadRequestException('One or more evidenceDocumentIds are invalid or do not exist');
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

    let saved: AuditFinding;
    try {
      saved = await this.findingRepo.save(finding);
    } catch (err: any) {
      if (err.name === 'OptimisticLockVersionMismatchError') {
        throw new ConflictException('Concurrent edit on finding detected. Please refresh and try again.');
      }
      throw err;
    }

    // Sync score & findings count
    await this.recalculateAuditScoreAndFindingsCount(auditId, tenantId);

    const action = isStatusChanged
      ? ActivityEvent.STATUS_CHANGED
      : ActivityEvent.RECORD_UPDATED;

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

  async removeFinding(
    auditId: string,
    findingId: string,
    tenantId: string,
    userId: string,
  ): Promise<void> {
    const audit = await this.findOne(auditId, tenantId);

    const finding = await this.findingRepo.findOne({
      where: { id: findingId, auditId, tenantId },
    });
    if (!finding) throw new NotFoundException('Finding not found');

    finding.deletedBy = userId;
    await this.findingRepo.save(finding);
    await this.findingRepo.softRemove(finding);

    // Sync score & findings count
    await this.recalculateAuditScoreAndFindingsCount(auditId, tenantId);

    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_ARCHIVED,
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

  async restoreFinding(
    auditId: string,
    findingId: string,
    tenantId: string,
    userId: string,
  ): Promise<AuditFinding> {
    const audit = await this.findOne(auditId, tenantId);

    const finding = await this.findingRepo.findOne({
      where: { id: findingId, auditId, tenantId },
      withDeleted: true,
    });

    if (!finding) throw new NotFoundException('Finding not found');
    if (!finding.deletedAt) throw new BadRequestException('Finding is not deleted');

    await this.findingRepo.recover(finding);
    finding.deletedBy = undefined;
    const restored = await this.findingRepo.save(finding);

    await this.recalculateAuditScoreAndFindingsCount(auditId, tenantId);

    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_RESTORED,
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
}
