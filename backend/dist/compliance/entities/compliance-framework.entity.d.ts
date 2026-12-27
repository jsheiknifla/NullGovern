import { TenantAwareEntity } from '../../common/entities/base.entity';
import { ComplianceRequirement } from './compliance-requirement.entity';
export declare class ComplianceFramework extends TenantAwareEntity {
    name: string;
    description?: string;
    frameworkVersion?: string;
    requirements: ComplianceRequirement[];
}
