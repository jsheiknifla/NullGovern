export declare abstract class BaseEntity {
    id: string;
    createdBy: string;
    createdAt: Date;
    updatedBy: string;
    updatedAt: Date;
    status: string;
    approvalStatus: string;
    version: number;
    comments: string[];
    attachments: any;
    deletedAt?: Date;
}
