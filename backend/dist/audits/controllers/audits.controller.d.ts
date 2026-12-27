import type { Response } from 'express';
import { AuditsService } from '../services/audits.service';
import { CreateAuditDto, UpdateAuditDto, AuditQueryDto } from '../dto/audit.dto';
import { CreateAuditFindingDto, UpdateAuditFindingDto } from '../dto/audit-finding.dto';
import type { AuthenticatedUser } from '../../common/interfaces';
export declare class AuditsController {
    private readonly auditsService;
    constructor(auditsService: AuditsService);
    getDashboardStats(user: AuthenticatedUser): Promise<{
        totalAudits: number;
        openAudits: number;
        completedAudits: number;
        criticalFindings: number;
        upcomingAudits: number;
        overdueFindings: number;
    }>;
    export(user: AuthenticatedUser, query: AuditQueryDto, res: Response): Promise<Response<any, Record<string, any>>>;
    create(user: AuthenticatedUser, dto: CreateAuditDto): Promise<import("../entities/audit.entity").Audit>;
    findAll(user: AuthenticatedUser, query: AuditQueryDto): Promise<{
        data: import("../entities/audit.entity").Audit[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string, user: AuthenticatedUser): Promise<import("../entities/audit.entity").Audit>;
    update(id: string, user: AuthenticatedUser, dto: UpdateAuditDto): Promise<import("../entities/audit.entity").Audit>;
    remove(id: string, user: AuthenticatedUser): Promise<void>;
    restore(id: string, user: AuthenticatedUser): Promise<import("../entities/audit.entity").Audit>;
    getFindings(auditId: string, user: AuthenticatedUser): Promise<import("../entities/audit-finding.entity").AuditFinding[]>;
    createFinding(auditId: string, user: AuthenticatedUser, dto: CreateAuditFindingDto): Promise<import("../entities/audit-finding.entity").AuditFinding>;
    updateFinding(auditId: string, findingId: string, user: AuthenticatedUser, dto: UpdateAuditFindingDto): Promise<import("../entities/audit-finding.entity").AuditFinding>;
    removeFinding(auditId: string, findingId: string, user: AuthenticatedUser): Promise<void>;
    restoreFinding(auditId: string, findingId: string, user: AuthenticatedUser): Promise<import("../entities/audit-finding.entity").AuditFinding>;
}
