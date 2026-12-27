import { TenantAwareEntity } from '../../common/entities';
export declare class Task extends TenantAwareEntity {
    title: string;
    description: string;
    priority: string;
    dueDate: Date;
    assignedTo: string;
}
