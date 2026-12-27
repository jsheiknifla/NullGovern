import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { AuditsService } from './audits.service';
import { Audit, AuditStatus, AuditPriority } from '../entities/audit.entity';
import {
  AuditFinding,
  FindingSeverity,
  FindingStatus,
} from '../entities/audit-finding.entity';
import { ActivityLogService } from '../../activity-log/activity-log.service';
import { NumberingService } from '../../numbering/numbering.service';
import { DocumentsService } from '../../documents/documents.service';

// ── Helpers ──────────────────────────────────────────────────────

const T = 'tenant-uuid-123';
const U = 'user-uuid-456';
const A_ID = 'audit-uuid-789';
const F_ID = 'finding-uuid-001';

function makeAudit(overrides: Partial<Audit> = {}): Audit {
  return {
    id: A_ID,
    tenantId: T,
    auditNumber: 'AUD-2026-0001',
    title: 'ISO 27001 Security Audit',
    description: 'Annual ISO audit',
    auditType: 'Internal',
    departmentId: 'Engineering',
    status: AuditStatus.PLANNED,
    priority: AuditPriority.HIGH,
    findingsCount: 0,
    overallScore: 100,
    version: 1,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    startDate: new Date('2026-02-01'),
    endDate: new Date('2026-03-01'),
    createdBy: U,
    updatedBy: U,
    findings: [],
    ...overrides,
  } as Audit;
}

function makeFinding(overrides: Partial<AuditFinding> = {}): AuditFinding {
  return {
    id: F_ID,
    auditId: A_ID,
    tenantId: T,
    title: 'Missing MFA on VPN',
    description: 'VPN access lacks multi-factor authentication',
    severity: FindingSeverity.HIGH,
    status: FindingStatus.OPEN,
    version: 1,
    createdAt: new Date('2026-01-15'),
    updatedAt: new Date('2026-01-15'),
    createdBy: U,
    updatedBy: U,
    ...overrides,
  } as AuditFinding;
}

// ── Mock query builder factory ──────────────────────────────────

function mockQb(returnData: any[] = [], returnCount = 0) {
  const qb: any = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([returnData, returnData.length]),
    getCount: jest.fn().mockResolvedValue(returnCount),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    execute: jest.fn().mockResolvedValue({ affected: 1 }),
  };
  return qb;
}

// ── Test Suite ───────────────────────────────────────────────────

describe('AuditsService', () => {
  let service: AuditsService;
  let auditRepo: jest.Mocked<Repository<Audit>>;
  let findingRepo: jest.Mocked<Repository<AuditFinding>>;
  let activityLogService: jest.Mocked<ActivityLogService>;
  let numberingService: jest.Mocked<NumberingService>;
  let documentsService: jest.Mocked<DocumentsService>;

  beforeEach(async () => {
    const auditQb = mockQb([makeAudit()], 1);
    const findingQb = mockQb([], 0);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditsService,
        {
          provide: getRepositoryToken(Audit),
          useValue: {
            create: jest.fn().mockImplementation((dto) => ({ ...makeAudit(), ...dto })),
            save: jest.fn().mockImplementation((a) => Promise.resolve({ ...makeAudit(), ...a })),
            findOne: jest.fn().mockResolvedValue(makeAudit()),
            find: jest.fn().mockResolvedValue([makeAudit()]),
            count: jest.fn().mockResolvedValue(5),
            update: jest.fn().mockResolvedValue({ affected: 1 }),
            softRemove: jest.fn().mockResolvedValue(makeAudit()),
            recover: jest.fn().mockResolvedValue(makeAudit()),
            createQueryBuilder: jest.fn().mockReturnValue(auditQb),
          },
        },
        {
          provide: getRepositoryToken(AuditFinding),
          useValue: {
            create: jest.fn().mockImplementation((dto) => ({ ...makeFinding(), ...dto })),
            save: jest.fn().mockImplementation((f) => Promise.resolve({ ...makeFinding(), ...f })),
            findOne: jest.fn().mockResolvedValue(makeFinding()),
            find: jest.fn().mockResolvedValue([]),
            count: jest.fn().mockResolvedValue(0),
            softRemove: jest.fn().mockResolvedValue(makeFinding()),
            recover: jest.fn().mockResolvedValue(makeFinding()),
            createQueryBuilder: jest.fn().mockReturnValue(findingQb),
          },
        },
        {
          provide: ActivityLogService,
          useValue: {
            logEvent: jest.fn().mockResolvedValue({ id: 'log-1' }),
          },
        },
        {
          provide: NumberingService,
          useValue: {
            generateNextNumber: jest.fn().mockResolvedValue('AUD-2026-0001'),
          },
        },
        {
          provide: DocumentsService,
          useValue: {
            validateDocumentsExist: jest.fn().mockResolvedValue(true),
          },
        },
      ],
    }).compile();

    service = module.get<AuditsService>(AuditsService);
    auditRepo = module.get(getRepositoryToken(Audit));
    findingRepo = module.get(getRepositoryToken(AuditFinding));
    activityLogService = module.get(ActivityLogService);
    numberingService = module.get(NumberingService);
    documentsService = module.get(DocumentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ── create() ────────────────────────────────────────────────────

  describe('create', () => {
    it('should create an audit with auto-generated audit number', async () => {
      const dto: any = { title: 'Test Audit', auditType: 'Internal' };
      const result = await service.create(T, U, dto);
      expect(numberingService.generateNextNumber).toHaveBeenCalledWith(T, 'AUD');
      expect(auditRepo.create).toHaveBeenCalled();
      expect(auditRepo.save).toHaveBeenCalled();
      expect(activityLogService.logEvent).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result.auditNumber).toBe('AUD-2026-0001');
    });

    it('should set default status PLANNED and priority MEDIUM', async () => {
      const dto: any = { title: 'Defaults Audit' };
      await service.create(T, U, dto);
      const createCall = auditRepo.create.mock.calls[0][0] as any;
      expect(createCall.status).toBe(AuditStatus.PLANNED);
      expect(createCall.priority).toBe(AuditPriority.MEDIUM);
    });

    it('should set overallScore to 100.0 by default', async () => {
      const dto: any = { title: 'Score Audit' };
      await service.create(T, U, dto);
      const createCall = auditRepo.create.mock.calls[0][0] as any;
      expect(createCall.overallScore).toBe(100.0);
    });

    it('should parse date strings into Date objects', async () => {
      const dto: any = {
        title: 'Dated Audit',
        startDate: '2026-06-01',
        endDate: '2026-07-01',
        completionDate: '2026-07-15',
      };
      await service.create(T, U, dto);
      const createCall = auditRepo.create.mock.calls[0][0] as any;
      expect(createCall.startDate).toBeInstanceOf(Date);
      expect(createCall.endDate).toBeInstanceOf(Date);
      expect(createCall.completionDate).toBeInstanceOf(Date);
    });

    it('should throw BadRequestException if endDate < startDate', async () => {
      const dto: any = {
        title: 'Bad Dates',
        startDate: '2026-10-01',
        endDate: '2026-09-01',
      };
      await expect(service.create(T, U, dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(T, U, dto)).rejects.toThrow(
        'End date cannot be earlier than start date',
      );
    });

    it('should allow creating when dates are not provided', async () => {
      const dto: any = { title: 'No Dates' };
      const result = await service.create(T, U, dto);
      expect(result).toBeDefined();
    });
  });

  // ── findAll() ───────────────────────────────────────────────────

  describe('findAll', () => {
    it('should return paginated results with defaults', async () => {
      const result = await service.findAll(T, {} as any);
      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('page');
      expect(result).toHaveProperty('limit');
      expect(result).toHaveProperty('totalPages');
      expect(result.page).toBe(1);
      expect(result.limit).toBe(20);
    });

    it('should apply search filter with sanitized wildcards', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { q: 'test%_query' } as any);
      expect(qb.andWhere).toHaveBeenCalled();
    });

    it('should apply status filter', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { status: AuditStatus.IN_PROGRESS } as any);
      expect(qb.andWhere).toHaveBeenCalledWith('audit.status = :status', {
        status: AuditStatus.IN_PROGRESS,
      });
    });

    it('should apply auditType filter', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { auditType: 'ISO' } as any);
      expect(qb.andWhere).toHaveBeenCalledWith('audit.auditType = :auditType', {
        auditType: 'ISO',
      });
    });

    it('should apply priority filter', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { priority: 'High' } as any);
      expect(qb.andWhere).toHaveBeenCalledWith('audit.priority = :priority', {
        priority: 'High',
      });
    });

    it('should apply departmentId filter', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { departmentId: 'Finance' } as any);
      expect(qb.andWhere).toHaveBeenCalledWith('audit.departmentId ILIKE :dept', {
        dept: '%Finance%',
      });
    });

    it('should apply department filter (alias for departmentId)', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { department: 'Engineering' } as any);
      expect(qb.andWhere).toHaveBeenCalledWith('audit.departmentId ILIKE :dept', {
        dept: '%Engineering%',
      });
    });

    it('should apply startDateFrom date filter', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { startDateFrom: '2026-01-01' } as any);
      expect(qb.andWhere).toHaveBeenCalled();
    });

    it('should apply startDateTo date filter', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { startDateTo: '2026-12-31' } as any);
      expect(qb.andWhere).toHaveBeenCalled();
    });

    it('should fallback to startDate/endDate query aliases', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { startDate: '2026-01-01', endDate: '2026-12-31' } as any);
      expect(qb.andWhere).toHaveBeenCalled();
    });

    it('should use whitelisted sortBy field', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { sortBy: 'overallScore', sortOrder: 'ASC' } as any);
      expect(qb.orderBy).toHaveBeenCalledWith('audit.overallScore', 'ASC');
    });

    it('should fallback to createdAt when sortBy is invalid', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      await service.findAll(T, { sortBy: 'malicious_field; DROP TABLE' } as any);
      expect(qb.orderBy).toHaveBeenCalledWith('audit.createdAt', 'DESC');
    });

    it('should calculate pagination correctly', async () => {
      const qb = mockQb([makeAudit()], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      const result = await service.findAll(T, { page: '3', limit: '5' } as any);
      expect(qb.skip).toHaveBeenCalledWith(10); // (3-1)*5
      expect(qb.take).toHaveBeenCalledWith(5);
      expect(result.page).toBe(3);
      expect(result.limit).toBe(5);
    });
  });

  // ── findOne() ───────────────────────────────────────────────────

  describe('findOne', () => {
    it('should return audit with relations', async () => {
      const result = await service.findOne(A_ID, T);
      expect(auditRepo.findOne).toHaveBeenCalledWith({
        where: { id: A_ID, tenantId: T },
        relations: ['findings'],
      });
      expect(result).toBeDefined();
    });

    it('should throw NotFoundException when audit does not exist', async () => {
      auditRepo.findOne.mockResolvedValueOnce(null);
      await expect(service.findOne('nonexistent', T)).rejects.toThrow(NotFoundException);
    });
  });

  // ── update() ────────────────────────────────────────────────────

  describe('update', () => {
    it('should update audit fields and log RECORD_UPDATED', async () => {
      const dto: any = { title: 'Updated Title' };
      const result = await service.update(A_ID, T, U, dto);
      expect(result).toBeDefined();
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'record_updated' }),
      );
    });

    it('should allow valid status transition Planned -> In Progress', async () => {
      const dto: any = { status: AuditStatus.IN_PROGRESS };
      const result = await service.update(A_ID, T, U, dto);
      expect(result).toBeDefined();
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'status_changed' }),
      );
    });

    it('should throw BadRequestException on invalid status transition Planned -> Closed', async () => {
      const dto: any = { status: AuditStatus.CLOSED };
      await expect(service.update(A_ID, T, U, dto)).rejects.toThrow(BadRequestException);
      await expect(service.update(A_ID, T, U, dto)).rejects.toThrow(
        /Invalid status transition/,
      );
    });

    it('should throw BadRequestException on terminal state Closed -> anything', async () => {
      auditRepo.findOne.mockResolvedValue(makeAudit({ status: AuditStatus.CLOSED }));
      const dto: any = { status: AuditStatus.DRAFT };
      await expect(service.update(A_ID, T, U, dto)).rejects.toThrow(BadRequestException);
      await expect(service.update(A_ID, T, U, dto)).rejects.toThrow(
        /None \(Terminal state\)/,
      );
    });

    it('should allow Cancelled -> Draft reactivation', async () => {
      auditRepo.findOne.mockResolvedValue(makeAudit({ status: AuditStatus.CANCELLED }));
      const dto: any = { status: AuditStatus.DRAFT };
      const result = await service.update(A_ID, T, U, dto);
      expect(result).toBeDefined();
    });

    it('should auto-set completionDate when transitioning to Completed', async () => {
      auditRepo.findOne.mockResolvedValue(makeAudit({ status: AuditStatus.REVIEW }));
      const dto: any = { status: AuditStatus.COMPLETED };
      await service.update(A_ID, T, U, dto);
      const savedArg = auditRepo.save.mock.calls[0][0] as any;
      expect(savedArg.completionDate).toBeInstanceOf(Date);
    });

    it('should throw ConflictException if optimistic lock version mismatches', async () => {
      auditRepo.findOne.mockResolvedValue(makeAudit({ version: 3 }));
      const dto: any = { title: 'Conflict', version: 1 };
      await expect(service.update(A_ID, T, U, dto)).rejects.toThrow(ConflictException);
      await expect(service.update(A_ID, T, U, dto)).rejects.toThrow(
        /Record version mismatch/,
      );
    });

    it('should pass when version matches', async () => {
      auditRepo.findOne.mockResolvedValue(makeAudit({ version: 2 }));
      const dto: any = { title: 'Match', version: 2 };
      const result = await service.update(A_ID, T, U, dto);
      expect(result).toBeDefined();
    });

    it('should skip version check when version is not provided', async () => {
      const dto: any = { title: 'No Version' };
      const result = await service.update(A_ID, T, U, dto);
      expect(result).toBeDefined();
    });

    it('should throw BadRequestException if updated endDate < startDate', async () => {
      auditRepo.findOne.mockResolvedValue(
        makeAudit({ startDate: new Date('2026-06-01') }),
      );
      const dto: any = { endDate: '2026-05-01' };
      await expect(service.update(A_ID, T, U, dto)).rejects.toThrow(BadRequestException);
    });

    it('should handle OptimisticLockVersionMismatchError from TypeORM save', async () => {
      const err = new Error('Version mismatch');
      (err as any).name = 'OptimisticLockVersionMismatchError';
      auditRepo.save.mockRejectedValueOnce(err);
      const dto: any = { title: 'Race' };
      await expect(service.update(A_ID, T, U, dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow non-optimistic-lock errors from save', async () => {
      auditRepo.save.mockRejectedValueOnce(new Error('DB connection lost'));
      const dto: any = { title: 'Error' };
      await expect(service.update(A_ID, T, U, dto)).rejects.toThrow('DB connection lost');
    });

    it('should parse startDate/endDate/completionDate strings', async () => {
      const dto: any = {
        startDate: '2026-08-01',
        endDate: '2026-09-01',
        completionDate: '2026-09-15',
      };
      await service.update(A_ID, T, U, dto);
      const savedArg = auditRepo.save.mock.calls[0][0] as any;
      expect(savedArg.startDate).toBeInstanceOf(Date);
      expect(savedArg.endDate).toBeInstanceOf(Date);
      expect(savedArg.completionDate).toBeInstanceOf(Date);
    });
  });

  // ── remove() (soft delete) ──────────────────────────────────────

  describe('remove', () => {
    it('should soft delete audit, cascade findings, and log activity', async () => {
      await service.remove(A_ID, T, U);
      expect(auditRepo.save).toHaveBeenCalled();
      expect(auditRepo.softRemove).toHaveBeenCalled();
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'record_archived' }),
      );
    });

    it('should set deletedBy on audit before soft remove', async () => {
      await service.remove(A_ID, T, U);
      const saveArg = auditRepo.save.mock.calls[0][0] as any;
      expect(saveArg.deletedBy).toBe(U);
    });

    it('should cascade soft delete child findings', async () => {
      const findingQb = mockQb();
      findingRepo.createQueryBuilder.mockReturnValue(findingQb as any);
      await service.remove(A_ID, T, U);
      expect(findingQb.update).toHaveBeenCalled();
      expect(findingQb.execute).toHaveBeenCalled();
    });
  });

  // ── restore() ───────────────────────────────────────────────────

  describe('restore', () => {
    it('should restore a soft-deleted audit and log activity', async () => {
      auditRepo.findOne.mockResolvedValueOnce(
        makeAudit({ deletedAt: new Date() } as any),
      );
      const result = await service.restore(A_ID, T, U);
      expect(auditRepo.recover).toHaveBeenCalled();
      expect(auditRepo.save).toHaveBeenCalled();
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'record_restored' }),
      );
      expect(result).toBeDefined();
    });

    it('should recover soft-deleted child findings', async () => {
      auditRepo.findOne.mockResolvedValueOnce(
        makeAudit({ deletedAt: new Date() } as any),
      );
      findingRepo.find.mockResolvedValueOnce([
        makeFinding({ deletedAt: new Date() } as any),
      ]);
      await service.restore(A_ID, T, U);
      expect(findingRepo.recover).toHaveBeenCalled();
      expect(findingRepo.save).toHaveBeenCalled();
    });

    it('should skip recovery for findings that are not deleted', async () => {
      auditRepo.findOne.mockResolvedValueOnce(
        makeAudit({ deletedAt: new Date() } as any),
      );
      findingRepo.find.mockResolvedValueOnce([
        makeFinding(), // no deletedAt
      ]);
      await service.restore(A_ID, T, U);
      expect(findingRepo.recover).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if audit does not exist', async () => {
      auditRepo.findOne.mockResolvedValueOnce(null);
      await expect(service.restore(A_ID, T, U)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if audit is not deleted', async () => {
      auditRepo.findOne.mockResolvedValueOnce(makeAudit()); // no deletedAt
      await expect(service.restore(A_ID, T, U)).rejects.toThrow(BadRequestException);
      await expect(
        service.restore(A_ID, T, U),
      ).rejects.toThrow('Audit is not deleted');
    });
  });

  // ── exportAuditsCsv() ───────────────────────────────────────────

  describe('exportAuditsCsv', () => {
    it('should return a CSV string with headers', async () => {
      const csv = await service.exportAuditsCsv(T, U, {} as any);
      expect(csv).toContain('Audit Number');
      expect(csv).toContain('Title');
      expect(csv).toContain('Overall Score (%)');
    });

    it('should include audit data rows', async () => {
      const csv = await service.exportAuditsCsv(T, U, {} as any);
      expect(csv).toContain('AUD-2026-0001');
      expect(csv).toContain('ISO 27001 Security Audit');
    });

    it('should escape CSV formula injection characters', async () => {
      const malicious = makeAudit({ title: '=HYPERLINK("evil.com")' });
      const qb = mockQb([malicious], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      const csv = await service.exportAuditsCsv(T, U, {} as any);
      expect(csv).toContain("'=HYPERLINK"); // should be prefixed with '
    });

    it('should handle null/undefined values in CSV', async () => {
      const sparse = makeAudit({
        departmentId: undefined,
        startDate: undefined,
        endDate: undefined,
        overallScore: undefined,
      } as any);
      const qb = mockQb([sparse], 1);
      auditRepo.createQueryBuilder.mockReturnValue(qb as any);
      const csv = await service.exportAuditsCsv(T, U, {} as any);
      expect(csv).toContain('N/A'); // departmentId fallback
    });

    it('should log export activity event', async () => {
      await service.exportAuditsCsv(T, U, {} as any);
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          targetType: 'audit_export',
          action: 'record_created',
        }),
      );
    });
  });

  // ── getDashboardStats() ─────────────────────────────────────────

  describe('getDashboardStats', () => {
    it('should return dashboard stat object', async () => {
      const stats = await service.getDashboardStats(T);
      expect(stats).toHaveProperty('totalAudits');
      expect(stats).toHaveProperty('openAudits');
      expect(stats).toHaveProperty('completedAudits');
      expect(stats).toHaveProperty('criticalFindings');
      expect(stats).toHaveProperty('upcomingAudits');
      expect(stats).toHaveProperty('overdueFindings');
    });

    it('should call correct repository methods', async () => {
      await service.getDashboardStats(T);
      expect(auditRepo.count).toHaveBeenCalled();
    });
  });

  // ── count() & countActive() ─────────────────────────────────────

  describe('count & countActive', () => {
    it('should return total audit count for tenant', async () => {
      const result = await service.count(T);
      expect(result).toBe(5);
      expect(auditRepo.count).toHaveBeenCalledWith({ where: { tenantId: T } });
    });

    it('should return active audit count excluding closed states', async () => {
      const result = await service.countActive(T);
      expect(typeof result).toBe('number');
    });
  });

  // ── findAll_legacy() ────────────────────────────────────────────

  describe('findAll_legacy', () => {
    it('should return all audits ordered by createdAt DESC', async () => {
      const result = await service.findAll_legacy(T);
      expect(auditRepo.find).toHaveBeenCalledWith({
        where: { tenantId: T },
        order: { createdAt: 'DESC' },
      });
      expect(result).toHaveLength(1);
    });
  });

  // ── findFindings() ──────────────────────────────────────────────

  describe('findFindings', () => {
    it('should return findings for a given audit', async () => {
      findingRepo.find.mockResolvedValueOnce([makeFinding()]);
      const result = await service.findFindings(A_ID, T);
      expect(result).toHaveLength(1);
      expect(findingRepo.find).toHaveBeenCalledWith({
        where: { auditId: A_ID, tenantId: T },
        order: { createdAt: 'DESC' },
      });
    });

    it('should throw NotFoundException if parent audit does not exist', async () => {
      auditRepo.findOne.mockResolvedValueOnce(null);
      await expect(service.findFindings(A_ID, T)).rejects.toThrow(NotFoundException);
    });
  });

  // ── createFinding() ─────────────────────────────────────────────

  describe('createFinding', () => {
    it('should create a finding, recalculate score, and log activity', async () => {
      const dto: any = { title: 'New Finding', severity: FindingSeverity.CRITICAL };
      const result = await service.createFinding(A_ID, T, U, dto);
      expect(result).toBeDefined();
      expect(findingRepo.create).toHaveBeenCalled();
      expect(findingRepo.save).toHaveBeenCalled();
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ targetType: 'audit_finding' }),
      );
    });

    it('should validate evidence documents if provided', async () => {
      const dto: any = {
        title: 'Evidence Finding',
        severity: FindingSeverity.HIGH,
        evidenceDocumentIds: ['doc-1', 'doc-2'],
      };
      await service.createFinding(A_ID, T, U, dto);
      expect(documentsService.validateDocumentsExist).toHaveBeenCalledWith(T, [
        'doc-1',
        'doc-2',
      ]);
    });

    it('should throw BadRequestException if evidence documents are invalid', async () => {
      documentsService.validateDocumentsExist.mockResolvedValueOnce(false);
      const dto: any = {
        title: 'Bad Evidence',
        severity: FindingSeverity.HIGH,
        evidenceDocumentIds: ['nonexistent-doc'],
      };
      await expect(service.createFinding(A_ID, T, U, dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should parse dueDate string to Date', async () => {
      const dto: any = {
        title: 'Due Date Finding',
        severity: FindingSeverity.MEDIUM,
        dueDate: '2026-09-01',
      };
      await service.createFinding(A_ID, T, U, dto);
      const createCall = findingRepo.create.mock.calls[0][0] as any;
      expect(createCall.dueDate).toBeInstanceOf(Date);
    });

    it('should set default status to OPEN', async () => {
      const dto: any = { title: 'Default Status', severity: FindingSeverity.LOW };
      await service.createFinding(A_ID, T, U, dto);
      const createCall = findingRepo.create.mock.calls[0][0] as any;
      expect(createCall.status).toBe(FindingStatus.OPEN);
    });
  });

  // ── updateFinding() ─────────────────────────────────────────────

  describe('updateFinding', () => {
    it('should update finding fields and log RECORD_UPDATED', async () => {
      const dto: any = { title: 'Updated Finding Title' };
      const result = await service.updateFinding(A_ID, F_ID, T, U, dto);
      expect(result).toBeDefined();
      expect(findingRepo.save).toHaveBeenCalled();
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'record_updated' }),
      );
    });

    it('should log STATUS_CHANGED when finding status changes', async () => {
      const dto: any = { status: FindingStatus.RESOLVED };
      await service.updateFinding(A_ID, F_ID, T, U, dto);
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'status_changed' }),
      );
    });

    it('should throw NotFoundException if finding does not exist', async () => {
      findingRepo.findOne.mockResolvedValueOnce(null);
      const dto: any = { title: 'Ghost Finding' };
      await expect(service.updateFinding(A_ID, F_ID, T, U, dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException on finding version mismatch', async () => {
      findingRepo.findOne.mockResolvedValueOnce(makeFinding({ version: 5 }));
      const dto: any = { title: 'Conflict', version: 2 };
      await expect(service.updateFinding(A_ID, F_ID, T, U, dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should handle OptimisticLockVersionMismatchError from finding save', async () => {
      const err = new Error('Version mismatch');
      (err as any).name = 'OptimisticLockVersionMismatchError';
      findingRepo.save.mockRejectedValueOnce(err);
      const dto: any = { title: 'Race' };
      await expect(service.updateFinding(A_ID, F_ID, T, U, dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should rethrow non-optimistic-lock errors from finding save', async () => {
      findingRepo.save.mockRejectedValueOnce(new Error('DB timeout'));
      const dto: any = { title: 'Error' };
      await expect(service.updateFinding(A_ID, F_ID, T, U, dto)).rejects.toThrow(
        'DB timeout',
      );
    });

    it('should validate evidence documents if provided on update', async () => {
      documentsService.validateDocumentsExist.mockResolvedValueOnce(false);
      const dto: any = { evidenceDocumentIds: ['bad-doc'] };
      await expect(service.updateFinding(A_ID, F_ID, T, U, dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should recalculate audit score after finding update', async () => {
      const dto: any = { severity: FindingSeverity.CRITICAL };
      await service.updateFinding(A_ID, F_ID, T, U, dto);
      expect(auditRepo.update).toHaveBeenCalled();
    });
  });

  // ── removeFinding() ─────────────────────────────────────────────

  describe('removeFinding', () => {
    it('should soft delete finding, recalculate score, and log activity', async () => {
      await service.removeFinding(A_ID, F_ID, T, U);
      expect(findingRepo.save).toHaveBeenCalled();
      expect(findingRepo.softRemove).toHaveBeenCalled();
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'record_archived', targetType: 'audit_finding' }),
      );
    });

    it('should throw NotFoundException if finding does not exist', async () => {
      findingRepo.findOne.mockResolvedValueOnce(null);
      await expect(service.removeFinding(A_ID, F_ID, T, U)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should set deletedBy on finding before soft remove', async () => {
      await service.removeFinding(A_ID, F_ID, T, U);
      const saveArg = findingRepo.save.mock.calls[0][0] as any;
      expect(saveArg.deletedBy).toBe(U);
    });
  });

  // ── restoreFinding() ────────────────────────────────────────────

  describe('restoreFinding', () => {
    it('should restore soft-deleted finding and log activity', async () => {
      findingRepo.findOne.mockResolvedValueOnce(
        makeFinding({ deletedAt: new Date() } as any),
      );
      const result = await service.restoreFinding(A_ID, F_ID, T, U);
      expect(findingRepo.recover).toHaveBeenCalled();
      expect(findingRepo.save).toHaveBeenCalled();
      expect(activityLogService.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'record_restored', targetType: 'audit_finding' }),
      );
      expect(result).toBeDefined();
    });

    it('should throw NotFoundException if finding does not exist', async () => {
      findingRepo.findOne.mockResolvedValueOnce(null);
      await expect(service.restoreFinding(A_ID, F_ID, T, U)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if finding is not deleted', async () => {
      findingRepo.findOne.mockResolvedValueOnce(makeFinding()); // no deletedAt
      await expect(service.restoreFinding(A_ID, F_ID, T, U)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should recalculate audit score after restoring a finding', async () => {
      findingRepo.findOne.mockResolvedValueOnce(
        makeFinding({ deletedAt: new Date() } as any),
      );
      await service.restoreFinding(A_ID, F_ID, T, U);
      expect(auditRepo.update).toHaveBeenCalled();
    });
  });

  // ── Score Calculation Integration ────────────────────────────────

  describe('score calculation (via createFinding)', () => {
    it('should deduct 25 points for Critical open finding', async () => {
      findingRepo.find.mockResolvedValueOnce([
        makeFinding({ severity: FindingSeverity.CRITICAL, status: FindingStatus.OPEN }),
      ]);
      const dto: any = { title: 'Critical', severity: FindingSeverity.CRITICAL };
      await service.createFinding(A_ID, T, U, dto);
      expect(auditRepo.update).toHaveBeenCalledWith(
        { id: A_ID, tenantId: T },
        { findingsCount: 1, overallScore: 75 },
      );
    });

    it('should deduct 15 points for High open finding', async () => {
      findingRepo.find.mockResolvedValueOnce([
        makeFinding({ severity: FindingSeverity.HIGH, status: FindingStatus.OPEN }),
      ]);
      const dto: any = { title: 'High', severity: FindingSeverity.HIGH };
      await service.createFinding(A_ID, T, U, dto);
      expect(auditRepo.update).toHaveBeenCalledWith(
        { id: A_ID, tenantId: T },
        { findingsCount: 1, overallScore: 85 },
      );
    });

    it('should deduct 10 points for Medium open finding', async () => {
      findingRepo.find.mockResolvedValueOnce([
        makeFinding({ severity: FindingSeverity.MEDIUM, status: FindingStatus.OPEN }),
      ]);
      const dto: any = { title: 'Medium', severity: FindingSeverity.MEDIUM };
      await service.createFinding(A_ID, T, U, dto);
      expect(auditRepo.update).toHaveBeenCalledWith(
        { id: A_ID, tenantId: T },
        { findingsCount: 1, overallScore: 90 },
      );
    });

    it('should deduct 5 points for Low open finding', async () => {
      findingRepo.find.mockResolvedValueOnce([
        makeFinding({ severity: FindingSeverity.LOW, status: FindingStatus.OPEN }),
      ]);
      const dto: any = { title: 'Low', severity: FindingSeverity.LOW };
      await service.createFinding(A_ID, T, U, dto);
      expect(auditRepo.update).toHaveBeenCalledWith(
        { id: A_ID, tenantId: T },
        { findingsCount: 1, overallScore: 95 },
      );
    });

    it('should not deduct points for Resolved/Closed findings', async () => {
      findingRepo.find.mockResolvedValueOnce([
        makeFinding({ severity: FindingSeverity.CRITICAL, status: FindingStatus.RESOLVED }),
        makeFinding({ severity: FindingSeverity.HIGH, status: FindingStatus.CLOSED }),
      ]);
      const dto: any = { title: 'No Deduction', severity: FindingSeverity.LOW };
      await service.createFinding(A_ID, T, U, dto);
      expect(auditRepo.update).toHaveBeenCalledWith(
        { id: A_ID, tenantId: T },
        { findingsCount: 2, overallScore: 100 },
      );
    });

    it('should clamp score to minimum 0', async () => {
      const manyFindings = Array.from({ length: 5 }, () =>
        makeFinding({ severity: FindingSeverity.CRITICAL, status: FindingStatus.OPEN }),
      );
      findingRepo.find.mockResolvedValueOnce(manyFindings); // 5 * 25 = 125, clamped to 0
      const dto: any = { title: 'Clamp', severity: FindingSeverity.CRITICAL };
      await service.createFinding(A_ID, T, U, dto);
      expect(auditRepo.update).toHaveBeenCalledWith(
        { id: A_ID, tenantId: T },
        { findingsCount: 5, overallScore: 0 },
      );
    });

    it('should deduct for In Progress findings as well', async () => {
      findingRepo.find.mockResolvedValueOnce([
        makeFinding({
          severity: FindingSeverity.HIGH,
          status: FindingStatus.IN_PROGRESS,
        }),
      ]);
      const dto: any = { title: 'InProg', severity: FindingSeverity.HIGH };
      await service.createFinding(A_ID, T, U, dto);
      expect(auditRepo.update).toHaveBeenCalledWith(
        { id: A_ID, tenantId: T },
        { findingsCount: 1, overallScore: 85 },
      );
    });
  });
});
