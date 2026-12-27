export declare abstract class TenantAwareEntity {
    id: string;
    tenantId: string;
    createdBy: string;
    createdAt: Date;
    updatedBy: string;
    updatedAt: Date;
    status: string;
    approvalStatus: string;
    version: number;
    deletedAt?: Date;
    attachments: Array<{
        id: string;
        fileName: string;
        fileUrl: string;
        fileSize: number;
        mimeType: string;
        uploadedBy: string;
        uploadedAt: string;
    }>;
}
