import { TenantAwareEntity } from '../../common/entities';
export declare class Audit extends TenantAwareEntity {
    title: string;
    description: string;
    leadAuditor: string;
    startDate: Date;
    endDate: Date;
}
