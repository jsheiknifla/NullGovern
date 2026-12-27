import { FindingSeverity, FindingStatus } from '../entities/audit-finding.entity';
export declare class CreateAuditFindingDto {
    title: string;
    description?: string;
    severity?: FindingSeverity;
    status?: FindingStatus;
    assignedTo?: string;
    dueDate?: string;
    resolution?: string;
    evidenceDocumentIds?: string[];
}
export declare class UpdateAuditFindingDto {
    title?: string;
    description?: string;
    severity?: FindingSeverity;
    status?: FindingStatus;
    assignedTo?: string;
    dueDate?: string;
    resolution?: string;
    evidenceDocumentIds?: string[];
    version?: number;
}
