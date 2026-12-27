import { TenantAwareEntity } from '../../common/entities';
import { Permission } from './permission.entity';
export declare class Role extends TenantAwareEntity {
    name: string;
    description: string;
    isSystemRole: boolean;
    permissions: Permission[];
}
