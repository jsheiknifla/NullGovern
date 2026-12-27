import { TenantAwareEntity } from '../../common/entities/base.entity';
import { Control } from './control.entity';
import { ComplianceRequirement } from './compliance-requirement.entity';
export declare class ControlRequirement extends TenantAwareEntity {
    controlId: string;
    control: Control;
    requirementId: string;
    requirement: ComplianceRequirement;
    notes?: string;
}
