import { TenantAwareEntity } from '../../common/entities/base.entity';
export declare class Task extends TenantAwareEntity {
    title: string;
    description: string;
    dueDate: Date;
    priority: string;
    assignedTo: string;
}
