import { TenantAwareEntity } from '../../common/entities/base.entity';
import { ControlRequirement } from './control-requirement.entity';
import { ControlEvidence } from './control-evidence.entity';
import { ControlAssessment } from './control-assessment.entity';
export declare class Control extends TenantAwareEntity {
    controlCode: string;
    title: string;
    description?: string;
    controlType?: string;
    implementationStatus: string;
    ownerId?: string;
    requirementMappings: ControlRequirement[];
    evidence: ControlEvidence[];
    assessments: ControlAssessment[];
}
