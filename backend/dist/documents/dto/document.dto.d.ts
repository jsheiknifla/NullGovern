import { DocumentType, DocumentStatus, ConfidentialityLevel } from '../entities/document.entity';
export declare class CreateDocumentDto {
    title: string;
    description?: string;
    documentType: DocumentType;
    category?: string;
    department?: string;
    ownerId?: string;
    approverId?: string;
    reviewerId?: string;
    confidentialityLevel?: ConfidentialityLevel;
    effectiveDate?: string;
    expiryDate?: string;
    reviewDate?: string;
    tags?: string[];
    folderId?: string;
    fileUrl?: string;
    fileName?: string;
    mimeType?: string;
    fileSize?: number;
    changeLog?: string;
}
export declare class UpdateDocumentDto {
    title?: string;
    description?: string;
    documentType?: DocumentType;
    category?: string;
    department?: string;
    ownerId?: string;
    approverId?: string;
    reviewerId?: string;
    confidentialityLevel?: ConfidentialityLevel;
    effectiveDate?: string;
    expiryDate?: string;
    reviewDate?: string;
    tags?: string[];
    folderId?: string;
    fileUrl?: string;
    fileName?: string;
    mimeType?: string;
    fileSize?: number;
    changeLog?: string;
}
export declare class UpdateDocumentStatusDto {
    documentStatus: DocumentStatus;
    comment?: string;
}
export declare class MoveDocumentDto {
    folderId?: string;
}
export declare class DocumentQueryDto {
    q?: string;
    documentType?: DocumentType;
    documentStatus?: DocumentStatus;
    department?: string;
    category?: string;
    folderId?: string;
    ownerId?: string;
    tags?: string;
    page?: number;
    limit?: number;
}
