import { TenantAwareEntity } from '../../common/entities';
import { Document } from './document.entity';
export declare class DocumentVersion extends TenantAwareEntity {
    documentId: string;
    document: Document;
    versionNumber: number;
    versionLabel: string;
    fileUrl: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    changeLog: string;
    isCurrent: boolean;
}
