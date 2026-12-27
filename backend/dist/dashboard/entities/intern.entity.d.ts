import { TenantAwareEntity } from '../../common/entities';
export declare class Intern extends TenantAwareEntity {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    department: string;
    startDate: Date;
    endDate: Date;
}
