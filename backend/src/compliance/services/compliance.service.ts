import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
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

@Injectable()
export class ComplianceService {
  constructor(
    @InjectRepository(ComplianceFramework)
    private readonly frameworkRepo: Repository<ComplianceFramework>,
    @InjectRepository(ComplianceRequirement)
    private readonly requirementRepo: Repository<ComplianceRequirement>,
    @InjectRepository(Control)
    private readonly controlRepo: Repository<Control>,
    @InjectRepository(ControlRequirement)
    private readonly controlReqRepo: Repository<ControlRequirement>,
    @InjectRepository(ControlEvidence)
    private readonly evidenceRepo: Repository<ControlEvidence>,
    @InjectRepository(ControlAssessment)
    private readonly assessmentRepo: Repository<ControlAssessment>,
  ) {}

  // ── Frameworks ──────────────────────────────────────────────────────────

  async createFramework(tenantId: string, userId: string, dto: CreateFrameworkDto): Promise<ComplianceFramework> {
    const framework = this.frameworkRepo.create({
      ...dto,
      tenantId,
      createdBy: userId,
      updatedBy: userId,
      status: dto.status ?? 'active',
    });
    return this.frameworkRepo.save(framework);
  }

  async findFrameworks(
    tenantId: string,
    query: FrameworkQueryDto,
  ): Promise<PaginatedResponseDto<ComplianceFramework>> {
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

    return new PaginatedResponseDto(items, total, page, limit);
  }

  async findFramework(id: string, tenantId: string): Promise<ComplianceFramework> {
    const framework = await this.frameworkRepo.findOne({
      where: { id, tenantId },
      relations: ['requirements'],
    });
    if (!framework) throw new NotFoundException('Compliance framework not found');
    return framework;
  }

  async updateFramework(
    id: string,
    tenantId: string,
    userId: string,
    dto: UpdateFrameworkDto,
  ): Promise<ComplianceFramework> {
    const framework = await this.findFramework(id, tenantId);
    Object.assign(framework, dto, { updatedBy: userId });
    return this.frameworkRepo.save(framework);
  }

  async deleteFramework(id: string, tenantId: string, userId: string): Promise<{ deleted: true }> {
    const framework = await this.findFramework(id, tenantId);
    framework.updatedBy = userId;
    await this.frameworkRepo.save(framework);
    await this.frameworkRepo.softRemove(framework);
    return { deleted: true };
  }

  // ── Requirements ────────────────────────────────────────────────────────

  async createRequirement(
    tenantId: string,
    userId: string,
    dto: CreateRequirementDto,
  ): Promise<ComplianceRequirement> {
    // Ensure framework belongs to tenant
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

  async findRequirements(
    tenantId: string,
    query: RequirementQueryDto,
  ): Promise<PaginatedResponseDto<ComplianceRequirement>> {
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

    return new PaginatedResponseDto(items, total, page, limit);
  }

  async findRequirement(id: string, tenantId: string): Promise<ComplianceRequirement> {
    const requirement = await this.requirementRepo.findOne({
      where: { id, tenantId },
      relations: ['framework', 'controlMappings', 'controlMappings.control'],
    });
    if (!requirement) throw new NotFoundException('Compliance requirement not found');
    return requirement;
  }

  async updateRequirement(
    id: string,
    tenantId: string,
    userId: string,
    dto: UpdateRequirementDto,
  ): Promise<ComplianceRequirement> {
    const requirement = await this.findRequirement(id, tenantId);
    Object.assign(requirement, dto, { updatedBy: userId });
    return this.requirementRepo.save(requirement);
  }

  async deleteRequirement(id: string, tenantId: string, userId: string): Promise<{ deleted: true }> {
    const requirement = await this.findRequirement(id, tenantId);
    requirement.updatedBy = userId;
    await this.requirementRepo.save(requirement);
    await this.requirementRepo.softRemove(requirement);
    return { deleted: true };
  }

  // ── Controls ────────────────────────────────────────────────────────────

  async createControl(tenantId: string, userId: string, dto: CreateControlDto): Promise<Control> {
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

  async findControls(
    tenantId: string,
    query: ControlQueryDto,
  ): Promise<PaginatedResponseDto<Control>> {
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
      qb.andWhere(
        '(ctrl.controlCode ILIKE :search OR ctrl.title ILIKE :search OR ctrl.description ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    const [items, total] = await qb
      .orderBy('ctrl.createdAt', query.sortOrder === 'ASC' ? 'ASC' : 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return new PaginatedResponseDto(items, total, page, limit);
  }

  async findControl(id: string, tenantId: string): Promise<Control> {
    const control = await this.controlRepo.findOne({
      where: { id, tenantId },
      relations: ['requirementMappings', 'requirementMappings.requirement', 'evidence', 'assessments'],
    });
    if (!control) throw new NotFoundException('Compliance control not found');
    return control;
  }

  async updateControl(
    id: string,
    tenantId: string,
    userId: string,
    dto: UpdateControlDto,
  ): Promise<Control> {
    const control = await this.findControl(id, tenantId);
    Object.assign(control, dto, { updatedBy: userId });
    return this.controlRepo.save(control);
  }

  async deleteControl(id: string, tenantId: string, userId: string): Promise<{ deleted: true }> {
    const control = await this.findControl(id, tenantId);
    control.updatedBy = userId;
    await this.controlRepo.save(control);
    await this.controlRepo.softRemove(control);
    return { deleted: true };
  }
}
