import { TenantAwareEntity } from '../../common/entities';
export declare class Permission extends TenantAwareEntity {
    name: string;
    description: string;
    module: string;
    action: string;
}
