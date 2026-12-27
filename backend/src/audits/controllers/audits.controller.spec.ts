import { Test, TestingModule } from '@nestjs/testing';
import { AuditsController } from './audits.controller';
import { AuditsService } from '../services/audits.service';
import { AuditStatus, AuditPriority } from '../entities/audit.entity';

describe('AuditsController', () => {
  let controller: AuditsController;
  let service: jest.Mocked<AuditsService>;

  const mockUser: any = {
    userId: 'user-uuid-123',
    tenantId: 'tenant-uuid-456',
    roles: ['Auditor'],
    permissions: [
      'Audit.View',
      'Audit.Create',
      'Audit.Update',
      'Audit.Delete',
      'Audit.Export',
    ],
  };

  const mockAudit: any = {
    id: 'audit-1',
    auditNumber: 'AUD-001',
    title: 'Financial Compliance Audit',
    status: AuditStatus.PLANNED,
    priority: AuditPriority.HIGH,
    findingsCount: 0,
    overallScore: 100,
  };

  const mockFinding: any = {
    id: 'finding-1',
    auditId: 'audit-1',
    title: 'Missing MFA',
    severity: 'High',
    status: 'Open',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuditsController],
      providers: [
        {
          provide: AuditsService,
          useValue: {
            create: jest.fn().mockResolvedValue(mockAudit),
            findAll: jest.fn().mockResolvedValue({
              data: [mockAudit],
              total: 1,
              page: 1,
              limit: 10,
              totalPages: 1,
            }),
            findOne: jest.fn().mockResolvedValue(mockAudit),
            update: jest.fn().mockResolvedValue(mockAudit),
            remove: jest.fn().mockResolvedValue(undefined),
            restore: jest.fn().mockResolvedValue(mockAudit),
            exportAuditsCsv: jest.fn().mockResolvedValue(
              'Audit Number,Title\nAUD-001,Financial Audit',
            ),
            getDashboardStats: jest.fn().mockResolvedValue({
              totalAudits: 5,
              openAudits: 2,
              completedAudits: 1,
              criticalFindings: 3,
              upcomingAudits: 1,
              overdueFindings: 2,
            }),
            findFindings: jest.fn().mockResolvedValue([mockFinding]),
            createFinding: jest.fn().mockResolvedValue(mockFinding),
            updateFinding: jest.fn().mockResolvedValue({
              ...mockFinding,
              title: 'Updated Finding',
            }),
            removeFinding: jest.fn().mockResolvedValue(undefined),
            restoreFinding: jest.fn().mockResolvedValue(mockFinding),
          },
        },
      ],
    }).compile();

    controller = module.get<AuditsController>(AuditsController);
    service = module.get(AuditsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // ── Dashboard Stats ───────────────────────────────────────

  describe('getDashboardStats', () => {
    it('should call service with tenantId and return stats', async () => {
      const res = await controller.getDashboardStats(mockUser);
      expect(service.getDashboardStats).toHaveBeenCalledWith(mockUser.tenantId);
      expect(res).toEqual(
        expect.objectContaining({ totalAudits: 5, openAudits: 2 }),
      );
    });
  });

  // ── Export ────────────────────────────────────────────────

  describe('export', () => {
    it('should call exportAuditsCsv and send CSV response', async () => {
      const mockRes: any = {
        attachment: jest.fn(),
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      };
      await controller.export(mockUser, {} as any, mockRes);
      expect(service.exportAuditsCsv).toHaveBeenCalledWith(
        mockUser.tenantId,
        mockUser.userId,
        {},
      );
      expect(mockRes.attachment).toHaveBeenCalledWith('audits-export.csv');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.send).toHaveBeenCalledWith(
        'Audit Number,Title\nAUD-001,Financial Audit',
      );
    });
  });

  // ── CRUD Operations ──────────────────────────────────────

  describe('create', () => {
    it('should call service.create with tenantId, userId, and dto', async () => {
      const dto: any = { title: 'Financial Compliance Audit' };
      const res = await controller.create(mockUser, dto);
      expect(service.create).toHaveBeenCalledWith(
        mockUser.tenantId,
        mockUser.userId,
        dto,
      );
      expect(res).toEqual(mockAudit);
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with tenantId and query', async () => {
      const query: any = { page: '1', limit: '10' };
      const res = await controller.findAll(mockUser, query);
      expect(service.findAll).toHaveBeenCalledWith(mockUser.tenantId, query);
      expect(res.data).toHaveLength(1);
      expect(res.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with id and tenantId', async () => {
      const res = await controller.findOne('audit-1', mockUser);
      expect(service.findOne).toHaveBeenCalledWith('audit-1', mockUser.tenantId);
      expect(res).toEqual(mockAudit);
    });
  });

  describe('update', () => {
    it('should call service.update with id, tenantId, userId, and dto', async () => {
      const dto: any = { title: 'Updated Title' };
      const res = await controller.update('audit-1', mockUser, dto);
      expect(service.update).toHaveBeenCalledWith(
        'audit-1',
        mockUser.tenantId,
        mockUser.userId,
        dto,
      );
      expect(res).toEqual(mockAudit);
    });
  });

  describe('remove', () => {
    it('should call service.remove with id, tenantId, and userId', async () => {
      await controller.remove('audit-1', mockUser);
      expect(service.remove).toHaveBeenCalledWith(
        'audit-1',
        mockUser.tenantId,
        mockUser.userId,
      );
    });
  });

  describe('restore', () => {
    it('should call service.restore with id, tenantId, and userId', async () => {
      const res = await controller.restore('audit-1', mockUser);
      expect(service.restore).toHaveBeenCalledWith(
        'audit-1',
        mockUser.tenantId,
        mockUser.userId,
      );
      expect(res).toEqual(mockAudit);
    });
  });

  // ── Findings Operations ──────────────────────────────────

  describe('getFindings', () => {
    it('should call service.findFindings with auditId and tenantId', async () => {
      const res = await controller.getFindings('audit-1', mockUser);
      expect(service.findFindings).toHaveBeenCalledWith(
        'audit-1',
        mockUser.tenantId,
      );
      expect(res).toHaveLength(1);
    });
  });

  describe('createFinding', () => {
    it('should call service.createFinding with auditId, tenantId, userId, dto', async () => {
      const dto: any = { title: 'Missing MFA', severity: 'High' };
      const res = await controller.createFinding('audit-1', mockUser, dto);
      expect(service.createFinding).toHaveBeenCalledWith(
        'audit-1',
        mockUser.tenantId,
        mockUser.userId,
        dto,
      );
      expect(res).toEqual(mockFinding);
    });
  });

  describe('updateFinding', () => {
    it('should call service.updateFinding with all params', async () => {
      const dto: any = { title: 'Updated Finding' };
      const res = await controller.updateFinding(
        'audit-1',
        'finding-1',
        mockUser,
        dto,
      );
      expect(service.updateFinding).toHaveBeenCalledWith(
        'audit-1',
        'finding-1',
        mockUser.tenantId,
        mockUser.userId,
        dto,
      );
      expect(res.title).toBe('Updated Finding');
    });
  });

  describe('removeFinding', () => {
    it('should call service.removeFinding with all params', async () => {
      await controller.removeFinding('audit-1', 'finding-1', mockUser);
      expect(service.removeFinding).toHaveBeenCalledWith(
        'audit-1',
        'finding-1',
        mockUser.tenantId,
        mockUser.userId,
      );
    });
  });

  describe('restoreFinding', () => {
    it('should call service.restoreFinding with all params', async () => {
      const res = await controller.restoreFinding(
        'audit-1',
        'finding-1',
        mockUser,
      );
      expect(service.restoreFinding).toHaveBeenCalledWith(
        'audit-1',
        'finding-1',
        mockUser.tenantId,
        mockUser.userId,
      );
      expect(res).toEqual(mockFinding);
    });
  });
});
