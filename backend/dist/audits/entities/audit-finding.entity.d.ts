import { Audit } from './audit.entity';
export declare enum FindingSeverity {
    LOW = "Low",
    MEDIUM = "Medium",
    HIGH = "High",
    CRITICAL = "Critical"
}
export declare enum FindingStatus {
    OPEN = "Open",
    IN_PROGRESS = "In Progress",
    RESOLVED = "Resolved",
    CLOSED = "Closed"
}
export declare class AuditFinding {
    id: string;
    auditId: string;
    tenantId: string;
    title: string;
    description: string;
    severity: FindingSeverity;
    status: FindingStatus;
    assignedTo: string;
    dueDate: Date;
    resolution: string;
    evidenceDocumentIds: string[];
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
    deletedBy?: string;
    version: number;
    audit: Audit;
}
