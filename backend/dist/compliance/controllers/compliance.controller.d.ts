import type { AuthenticatedUser } from '../../common/interfaces';
import { ComplianceService } from '../services/compliance.service';
import { CreateFrameworkDto, UpdateFrameworkDto, FrameworkQueryDto } from '../dto/framework.dto';
import { CreateRequirementDto, UpdateRequirementDto, RequirementQueryDto } from '../dto/requirement.dto';
import { CreateControlDto, UpdateControlDto, ControlQueryDto } from '../dto/control.dto';
export declare class ComplianceController {
    private readonly complianceService;
    constructor(complianceService: ComplianceService);
    createFramework(user: AuthenticatedUser, dto: CreateFrameworkDto): Promise<import("../entities/compliance-framework.entity").ComplianceFramework>;
    findFrameworks(user: AuthenticatedUser, query: FrameworkQueryDto): Promise<import("../../common/dto").PaginatedResponseDto<import("../entities/compliance-framework.entity").ComplianceFramework>>;
    findFramework(id: string, user: AuthenticatedUser): Promise<import("../entities/compliance-framework.entity").ComplianceFramework>;
    updateFramework(id: string, user: AuthenticatedUser, dto: UpdateFrameworkDto): Promise<import("../entities/compliance-framework.entity").ComplianceFramework>;
    deleteFramework(id: string, user: AuthenticatedUser): Promise<{
        deleted: true;
    }>;
    createRequirement(user: AuthenticatedUser, dto: CreateRequirementDto): Promise<import("../entities/compliance-requirement.entity").ComplianceRequirement>;
    findRequirements(user: AuthenticatedUser, query: RequirementQueryDto): Promise<import("../../common/dto").PaginatedResponseDto<import("../entities/compliance-requirement.entity").ComplianceRequirement>>;
    findRequirement(id: string, user: AuthenticatedUser): Promise<import("../entities/compliance-requirement.entity").ComplianceRequirement>;
    updateRequirement(id: string, user: AuthenticatedUser, dto: UpdateRequirementDto): Promise<import("../entities/compliance-requirement.entity").ComplianceRequirement>;
    deleteRequirement(id: string, user: AuthenticatedUser): Promise<{
        deleted: true;
    }>;
    createControl(user: AuthenticatedUser, dto: CreateControlDto): Promise<import("../entities/control.entity").Control>;
    findControls(user: AuthenticatedUser, query: ControlQueryDto): Promise<import("../../common/dto").PaginatedResponseDto<import("../entities/control.entity").Control>>;
    findControl(id: string, user: AuthenticatedUser): Promise<import("../entities/control.entity").Control>;
    updateControl(id: string, user: AuthenticatedUser, dto: UpdateControlDto): Promise<import("../entities/control.entity").Control>;
    deleteControl(id: string, user: AuthenticatedUser): Promise<{
        deleted: true;
    }>;
}
