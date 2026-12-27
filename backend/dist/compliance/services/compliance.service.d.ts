import { Repository } from 'typeorm';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { ComplianceFramework } from '../entities/compliance-framework.entity';
import { ComplianceRequirement } from '../entities/compliance-requirement.entity';
import { Control } from '../entities/control.entity';
import { ControlRequirement } from '../entities/control-requirement.entity';
import { ControlEvidence } from '../entities/control-evidence.entity';
import { ControlAssessment } from '../entities/control-assessment.entity';
import { CreateFrameworkDto, UpdateFrameworkDto, FrameworkQueryDto } from '../dto/framework.dto';
import { CreateRequirementDto, UpdateRequirementDto, RequirementQueryDto } from '../dto/requirement.dto';
import { CreateControlDto, UpdateControlDto, ControlQueryDto } from '../dto/control.dto';
export declare class ComplianceService {
    private readonly frameworkRepo;
    private readonly requirementRepo;
    private readonly controlRepo;
    private readonly controlReqRepo;
    private readonly evidenceRepo;
    private readonly assessmentRepo;
    constructor(frameworkRepo: Repository<ComplianceFramework>, requirementRepo: Repository<ComplianceRequirement>, controlRepo: Repository<Control>, controlReqRepo: Repository<ControlRequirement>, evidenceRepo: Repository<ControlEvidence>, assessmentRepo: Repository<ControlAssessment>);
    createFramework(tenantId: string, userId: string, dto: CreateFrameworkDto): Promise<ComplianceFramework>;
    findFrameworks(tenantId: string, query: FrameworkQueryDto): Promise<PaginatedResponseDto<ComplianceFramework>>;
    findFramework(id: string, tenantId: string): Promise<ComplianceFramework>;
    updateFramework(id: string, tenantId: string, userId: string, dto: UpdateFrameworkDto): Promise<ComplianceFramework>;
    deleteFramework(id: string, tenantId: string, userId: string): Promise<{
        deleted: true;
    }>;
    createRequirement(tenantId: string, userId: string, dto: CreateRequirementDto): Promise<ComplianceRequirement>;
    findRequirements(tenantId: string, query: RequirementQueryDto): Promise<PaginatedResponseDto<ComplianceRequirement>>;
    findRequirement(id: string, tenantId: string): Promise<ComplianceRequirement>;
    updateRequirement(id: string, tenantId: string, userId: string, dto: UpdateRequirementDto): Promise<ComplianceRequirement>;
    deleteRequirement(id: string, tenantId: string, userId: string): Promise<{
        deleted: true;
    }>;
    createControl(tenantId: string, userId: string, dto: CreateControlDto): Promise<Control>;
    findControls(tenantId: string, query: ControlQueryDto): Promise<PaginatedResponseDto<Control>>;
    findControl(id: string, tenantId: string): Promise<Control>;
    updateControl(id: string, tenantId: string, userId: string, dto: UpdateControlDto): Promise<Control>;
    deleteControl(id: string, tenantId: string, userId: string): Promise<{
        deleted: true;
    }>;
}
