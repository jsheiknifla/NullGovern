import { TenantAwareEntity } from '../../common/entities';
export declare class UserPermissionOverride extends TenantAwareEntity {
    userId: string;
    permissionId: string;
    allowed: boolean;
}
