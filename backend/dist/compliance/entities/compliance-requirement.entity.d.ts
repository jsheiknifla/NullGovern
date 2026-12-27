import { TenantAwareEntity } from '../../common/entities/base.entity';
import { ComplianceFramework } from './compliance-framework.entity';
import { ControlRequirement } from './control-requirement.entity';
export declare class ComplianceRequirement extends TenantAwareEntity {
    frameworkId: string;
    framework: ComplianceFramework;
    code: string;
    title: string;
    description?: string;
    category?: string;
    complianceStatus: string;
    controlMappings: ControlRequirement[];
}
