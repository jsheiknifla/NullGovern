"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComplianceService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_dto_1 = require("../../common/dto/pagination.dto");
const compliance_framework_entity_1 = require("../entities/compliance-framework.entity");
const compliance_requirement_entity_1 = require("../entities/compliance-requirement.entity");
const control_entity_1 = require("../entities/control.entity");
const control_requirement_entity_1 = require("../entities/control-requirement.entity");
const control_evidence_entity_1 = require("../entities/control-evidence.entity");
const control_assessment_entity_1 = require("../entities/control-assessment.entity");
let ComplianceService = class ComplianceService {
    frameworkRepo;
    requirementRepo;
    controlRepo;
    controlReqRepo;
    evidenceRepo;
    assessmentRepo;
    constructor(frameworkRepo, requirementRepo, controlRepo, controlReqRepo, evidenceRepo, assessmentRepo) {
        this.frameworkRepo = frameworkRepo;
        this.requirementRepo = requirementRepo;
        this.controlRepo = controlRepo;
        this.controlReqRepo = controlReqRepo;
        this.evidenceRepo = evidenceRepo;
        this.assessmentRepo = assessmentRepo;
    }
    async createFramework(tenantId, userId, dto) {
        const framework = this.frameworkRepo.create({
            ...dto,
            tenantId,
            createdBy: userId,
            updatedBy: userId,
            status: dto.status ?? 'active',
        });
        return this.frameworkRepo.save(framework);
    }
    async findFrameworks(tenantId, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const qb = this.frameworkRepo
            .createQueryBuilder('fw')
            .leftJoinAndSelect('fw.requirements', 'req')
            .where('fw.tenantId = :tenantId', { tenantId });
        if (query.status) {
            qb.andWhere('fw.status = :status', { status: query.status });
        }
        if (query.search) {
            qb.andWhere('(fw.name ILIKE :search OR fw.description ILIKE :search)', {
                search: `%${query.search}%`,
            });
        }
        const [items, total] = await qb
            .orderBy('fw.createdAt', query.sortOrder === 'ASC' ? 'ASC' : 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return new pagination_dto_1.PaginatedResponseDto(items, total, page, limit);
    }
    async findFramework(id, tenantId) {
        const framework = await this.frameworkRepo.findOne({
            where: { id, tenantId },
            relations: ['requirements'],
        });
        if (!framework)
            throw new common_1.NotFoundException('Compliance framework not found');
        return framework;
    }
    async updateFramework(id, tenantId, userId, dto) {
        const framework = await this.findFramework(id, tenantId);
        Object.assign(framework, dto, { updatedBy: userId });
        return this.frameworkRepo.save(framework);
    }
    async deleteFramework(id, tenantId, userId) {
        const framework = await this.findFramework(id, tenantId);
        framework.updatedBy = userId;
        await this.frameworkRepo.save(framework);
        await this.frameworkRepo.softRemove(framework);
        return { deleted: true };
    }
    async createRequirement(tenantId, userId, dto) {
        await this.findFramework(dto.frameworkId, tenantId);
        const requirement = this.requirementRepo.create({
            ...dto,
            tenantId,
            createdBy: userId,
            updatedBy: userId,
            complianceStatus: dto.complianceStatus ?? 'not_assessed',
            status: dto.status ?? 'active',
        });
        return this.requirementRepo.save(requirement);
    }
    async findRequirements(tenantId, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const qb = this.requirementRepo
            .createQueryBuilder('req')
            .leftJoinAndSelect('req.framework', 'fw')
            .where('req.tenantId = :tenantId', { tenantId });
        if (query.frameworkId) {
            qb.andWhere('req.frameworkId = :frameworkId', { frameworkId: query.frameworkId });
        }
        if (query.complianceStatus) {
            qb.andWhere('req.complianceStatus = :complianceStatus', { complianceStatus: query.complianceStatus });
        }
        if (query.search) {
            qb.andWhere('(req.code ILIKE :search OR req.title ILIKE :search OR req.description ILIKE :search)', {
                search: `%${query.search}%`,
            });
        }
        const [items, total] = await qb
            .orderBy('req.code', query.sortOrder === 'ASC' ? 'ASC' : 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return new pagination_dto_1.PaginatedResponseDto(items, total, page, limit);
    }
    async findRequirement(id, tenantId) {
        const requirement = await this.requirementRepo.findOne({
            where: { id, tenantId },
            relations: ['framework', 'controlMappings', 'controlMappings.control'],
        });
        if (!requirement)
            throw new common_1.NotFoundException('Compliance requirement not found');
        return requirement;
    }
    async updateRequirement(id, tenantId, userId, dto) {
        const requirement = await this.findRequirement(id, tenantId);
        Object.assign(requirement, dto, { updatedBy: userId });
        return this.requirementRepo.save(requirement);
    }
    async deleteRequirement(id, tenantId, userId) {
        const requirement = await this.findRequirement(id, tenantId);
        requirement.updatedBy = userId;
        await this.requirementRepo.save(requirement);
        await this.requirementRepo.softRemove(requirement);
        return { deleted: true };
    }
    async createControl(tenantId, userId, dto) {
        const control = this.controlRepo.create({
            ...dto,
            tenantId,
            createdBy: userId,
            updatedBy: userId,
            implementationStatus: dto.implementationStatus ?? 'planned',
            status: dto.status ?? 'active',
        });
        return this.controlRepo.save(control);
    }
    async findControls(tenantId, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const qb = this.controlRepo
            .createQueryBuilder('ctrl')
            .leftJoinAndSelect('ctrl.requirementMappings', 'mapping')
            .where('ctrl.tenantId = :tenantId', { tenantId });
        if (query.implementationStatus) {
            qb.andWhere('ctrl.implementationStatus = :implementationStatus', {
                implementationStatus: query.implementationStatus,
            });
        }
        if (query.controlType) {
            qb.andWhere('ctrl.controlType = :controlType', { controlType: query.controlType });
        }
        if (query.search) {
            qb.andWhere('(ctrl.controlCode ILIKE :search OR ctrl.title ILIKE :search OR ctrl.description ILIKE :search)', { search: `%${query.search}%` });
        }
        const [items, total] = await qb
            .orderBy('ctrl.createdAt', query.sortOrder === 'ASC' ? 'ASC' : 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return new pagination_dto_1.PaginatedResponseDto(items, total, page, limit);
    }
    async findControl(id, tenantId) {
        const control = await this.controlRepo.findOne({
            where: { id, tenantId },
            relations: ['requirementMappings', 'requirementMappings.requirement', 'evidence', 'assessments'],
        });
        if (!control)
            throw new common_1.NotFoundException('Compliance control not found');
        return control;
    }
    async updateControl(id, tenantId, userId, dto) {
        const control = await this.findControl(id, tenantId);
        Object.assign(control, dto, { updatedBy: userId });
        return this.controlRepo.save(control);
    }
    async deleteControl(id, tenantId, userId) {
        const control = await this.findControl(id, tenantId);
        control.updatedBy = userId;
        await this.controlRepo.save(control);
        await this.controlRepo.softRemove(control);
        return { deleted: true };
    }
};
exports.ComplianceService = ComplianceService;
exports.ComplianceService = ComplianceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(compliance_framework_entity_1.ComplianceFramework)),
    __param(1, (0, typeorm_1.InjectRepository)(compliance_requirement_entity_1.ComplianceRequirement)),
    __param(2, (0, typeorm_1.InjectRepository)(control_entity_1.Control)),
    __param(3, (0, typeorm_1.InjectRepository)(control_requirement_entity_1.ControlRequirement)),
    __param(4, (0, typeorm_1.InjectRepository)(control_evidence_entity_1.ControlEvidence)),
    __param(5, (0, typeorm_1.InjectRepository)(control_assessment_entity_1.ControlAssessment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ComplianceService);
//# sourceMappingURL=compliance.service.js.map