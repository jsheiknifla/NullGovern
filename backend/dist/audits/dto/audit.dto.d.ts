import { AuditType, AuditStatus, AuditPriority } from '../entities/audit.entity';
export declare class CreateAuditDto {
    title: string;
    description?: string;
    auditType?: AuditType;
    departmentId?: string;
    ownerId?: string;
    leadAuditorId?: string;
    status?: AuditStatus;
    priority?: AuditPriority;
    startDate?: string;
    endDate?: string;
    completionDate?: string;
    scope?: string;
    objectives?: string;
    methodology?: string;
    overallScore?: number;
    remarks?: string;
}
export declare class UpdateAuditDto {
    title?: string;
    description?: string;
    auditType?: AuditType;
    departmentId?: string;
    ownerId?: string;
    leadAuditorId?: string;
    status?: AuditStatus;
    priority?: AuditPriority;
    startDate?: string;
    endDate?: string;
    completionDate?: string;
    scope?: string;
    objectives?: string;
    methodology?: string;
    overallScore?: number;
    remarks?: string;
    version?: number;
}
export declare class AuditQueryDto {
    q?: string;
    status?: AuditStatus;
    auditType?: AuditType;
    priority?: AuditPriority;
    department?: string;
    departmentId?: string;
    startDateFrom?: string;
    startDateTo?: string;
    startDate?: string;
    endDate?: string;
    page?: string;
    limit?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
}
