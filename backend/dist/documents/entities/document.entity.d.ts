import { TenantAwareEntity } from '../../common/entities';
import { DocumentFolder } from './document-folder.entity';
import { DocumentVersion } from './document-version.entity';
export declare enum DocumentType {
    POLICY = "policy",
    SOP = "sop",
    STANDARD = "standard",
    GUIDELINE = "guideline",
    FORM = "form",
    TEMPLATE = "template",
    AGREEMENT = "agreement",
    CONTRACT = "contract",
    EVIDENCE = "evidence",
    REPORT = "report",
    MANUAL = "manual",
    CUSTOM = "custom"
}
export declare enum DocumentStatus {
    DRAFT = "draft",
    UNDER_REVIEW = "under_review",
    PENDING_APPROVAL = "pending_approval",
    APPROVED = "approved",
    PUBLISHED = "published",
    ARCHIVED = "archived",
    REJECTED = "rejected"
}
export declare enum ConfidentialityLevel {
    PUBLIC = "public",
    INTERNAL = "internal",
    CONFIDENTIAL = "confidential",
    RESTRICTED = "restricted"
}
export declare class Document extends TenantAwareEntity {
    documentNumber: string;
    title: string;
    description: string;
    documentType: DocumentType;
    category: string;
    department: string;
    ownerId: string;
    approverId: string;
    reviewerId: string;
    documentStatus: DocumentStatus;
    confidentialityLevel: ConfidentialityLevel;
    effectiveDate: Date;
    expiryDate: Date;
    reviewDate: Date;
    tags: string[];
    folderId: string;
    folder: DocumentFolder;
    versions: DocumentVersion[];
    fileUrl: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    currentVersionNumber: number;
    meta: Record<string, any>;
}
