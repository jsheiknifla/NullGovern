import { TenantAwareEntity } from '../../common/entities/base.entity';
import { AuditFinding } from './audit-finding.entity';
export declare enum AuditType {
    INTERNAL = "Internal",
    EXTERNAL = "External",
    COMPLIANCE = "Compliance",
    SECURITY = "Security",
    ISO = "ISO",
    VENDOR = "Vendor",
    FINANCIAL = "Financial",
    OPERATIONAL = "Operational"
}
export declare enum AuditStatus {
    DRAFT = "Draft",
    PLANNED = "Planned",
    SCHEDULED = "Scheduled",
    IN_PROGRESS = "In Progress",
    ON_HOLD = "On Hold",
    REVIEW = "Review",
    COMPLETED = "Completed",
    CLOSED = "Closed",
    CANCELLED = "Cancelled"
}
export declare enum AuditPriority {
    LOW = "Low",
    MEDIUM = "Medium",
    HIGH = "High",
    CRITICAL = "Critical"
}
export declare class Audit extends TenantAwareEntity {
    auditNumber: string;
    title: string;
    description: string;
    auditType: AuditType;
    departmentId: string;
    ownerId: string;
    leadAuditorId: string;
    priority: AuditPriority;
    startDate: Date;
    endDate: Date;
    completionDate: Date;
    scope: string;
    objectives: string;
    methodology: string;
    overallScore: number;
    remarks: string;
    findingsCount: number;
    deletedBy?: string;
    findings: AuditFinding[];
}
