import { TenantAwareEntity } from '../../common/entities/base.entity';
import { Control } from './control.entity';
export declare class ControlAssessment extends TenantAwareEntity {
    controlId: string;
    control: Control;
    assessorId?: string;
    result: string;
    findings?: string;
    assessedAt?: Date;
}
