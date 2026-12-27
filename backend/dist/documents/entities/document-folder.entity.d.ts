import { TenantAwareEntity } from '../../common/entities';
export declare class DocumentFolder extends TenantAwareEntity {
    name: string;
    description: string;
    parentId: string;
    parent: DocumentFolder;
    children: DocumentFolder[];
    path: string;
    confidentialityLevel: string;
    allowedRoles: string[];
}
