import { Repository } from 'typeorm';
import { Audit } from '../entities/audit.entity';
import { AuditFinding } from '../entities/audit-finding.entity';
import { CreateAuditDto, UpdateAuditDto, AuditQueryDto } from '../dto/audit.dto';
import { CreateAuditFindingDto, UpdateAuditFindingDto } from '../dto/audit-finding.dto';
import { ActivityLogService } from '../../activity-log/activity-log.service';
import { NumberingService } from '../../numbering/numbering.service';
import { DocumentsService } from '../../documents/documents.service';
export declare class AuditsService {
    private readonly auditRepo;
    private readonly findingRepo;
    private readonly activityLogService;
    private readonly numberingService;
    private readonly documentsService;
    constructor(auditRepo: Repository<Audit>, findingRepo: Repository<AuditFinding>, activityLogService: ActivityLogService, numberingService: NumberingService, documentsService: DocumentsService);
    create(tenantId: string, userId: string, dto: CreateAuditDto): Promise<Audit>;
    findAll(tenantId: string, query: AuditQueryDto): Promise<{
        data: Audit[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string, tenantId: string): Promise<Audit>;
    update(id: string, tenantId: string, userId: string, dto: UpdateAuditDto): Promise<Audit>;
    remove(id: string, tenantId: string, userId: string): Promise<void>;
    restore(id: string, tenantId: string, userId: string): Promise<Audit>;
    exportAuditsCsv(tenantId: string, userId: string, query: AuditQueryDto): Promise<string>;
    getDashboardStats(tenantId: string): Promise<{
        totalAudits: number;
        openAudits: number;
        completedAudits: number;
        criticalFindings: number;
        upcomingAudits: number;
        overdueFindings: number;
    }>;
    count(tenantId: string): Promise<number>;
    countActive(tenantId: string): Promise<number>;
    findAll_legacy(tenantId: string): Promise<Audit[]>;
    private recalculateAuditScoreAndFindingsCount;
    findFindings(auditId: string, tenantId: string): Promise<AuditFinding[]>;
    createFinding(auditId: string, tenantId: string, userId: string, dto: CreateAuditFindingDto): Promise<AuditFinding>;
    updateFinding(auditId: string, findingId: string, tenantId: string, userId: string, dto: UpdateAuditFindingDto): Promise<AuditFinding>;
    removeFinding(auditId: string, findingId: string, tenantId: string, userId: string): Promise<void>;
    restoreFinding(auditId: string, findingId: string, tenantId: string, userId: string): Promise<AuditFinding>;
}
