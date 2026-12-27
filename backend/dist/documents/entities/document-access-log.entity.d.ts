export declare enum DocumentAccessType {
    VIEW = "view",
    DOWNLOAD = "download",
    SHARE = "share"
}
export declare class DocumentAccessLog {
    id: string;
    tenantId: string;
    documentId: string;
    userId: string;
    accessType: DocumentAccessType;
    accessedAt: Date;
}
