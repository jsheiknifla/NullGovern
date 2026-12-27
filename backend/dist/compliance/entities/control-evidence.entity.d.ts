import { TenantAwareEntity } from '../../common/entities/base.entity';
import { Control } from './control.entity';
export declare class ControlEvidence extends TenantAwareEntity {
    controlId: string;
    control: Control;
    title: string;
    description?: string;
    fileUrl?: string;
    collectedAt?: Date;
}
