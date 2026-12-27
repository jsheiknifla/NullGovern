import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Risk, RiskStatus } from '../entities/risk.entity';
import { RiskCategory } from '../entities/risk-category.entity';
import { CreateRiskDto, UpdateRiskDto, RiskQueryDto } from '../dto/risk.dto';
import { ActivityLogService } from '../../activity-log/activity-log.service';
import { ActivityEvent } from '../../common/interfaces';

const ALLOWED_SORT_FIELDS = [
  'createdAt',
  'updatedAt',
  'title',
  'status',
  'likelihood_score',
  'impact_score',
  'inherent_score',
  'residual_score',
];

@Injectable()
export class RiskService {
  constructor(
    @InjectRepository(Risk)
    private readonly riskRepo: Repository<Risk>,
    @InjectRepository(RiskCategory)
    private readonly categoryRepo: Repository<RiskCategory>,
    private readonly activityLogService: ActivityLogService,
  ) {}

  async create(tenantId: string, userId: string, dto: CreateRiskDto): Promise<Risk> {
    // Optional category check
    if (dto.category_id) {
      const category = await this.categoryRepo.findOne({
        where: { id: dto.category_id, tenantId },
      });
      if (!category) throw new BadRequestException('Invalid category ID');
    }

    const risk = this.riskRepo.create({
      ...dto,
      tenantId,
      status: dto.status || RiskStatus.DRAFT,
      createdBy: userId,
      updatedBy: userId,
    });

    const saved = await this.riskRepo.save(risk);

    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_CREATED,
      targetType: 'risk',
      targetId: saved.id,
      meta: {
        title: saved.title,
        status: saved.status,
      },
    });

    return saved;
  }

  async findAllCategories(tenantId: string): Promise<RiskCategory[]> {
    return this.categoryRepo.find({ where: { tenantId } });
  }

  async findAll(
    tenantId: string,
    query: RiskQueryDto,
  ): Promise<{
    data: Risk[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { q, status, category_id, page, limit, sortBy, sortOrder } = query;

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 20;
    const skip = (pageNum - 1) * limitNum;
    const order = sortOrder === 'ASC' ? 'ASC' : 'DESC';
    const orderField = sortBy && ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'createdAt';

    const qb = this.riskRepo
      .createQueryBuilder('risk')
      .leftJoinAndSelect('risk.category', 'category')
      .where('risk.tenantId = :tenantId', { tenantId })
      .andWhere('risk.deletedAt IS NULL');

    if (q) {
      const sanitizedQ = q.replace(/[%_]/g, '\\$&');
      qb.andWhere(
        '(risk.title ILIKE :q OR risk.description ILIKE :q)',
        { q: `%${sanitizedQ}%` },
      );
    }

    if (status) {
      qb.andWhere('risk.status = :status', { status });
    }

    if (category_id) {
      qb.andWhere('risk.category_id = :category_id', { category_id });
    }

    qb.orderBy(`risk.${orderField}`, order);
    qb.skip(skip).take(limitNum);

    const [data, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / limitNum);

    return {
      data,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
    };
  }

  async findOne(id: string, tenantId: string): Promise<Risk> {
    const risk = await this.riskRepo.findOne({
      where: { id, tenantId },
      relations: ['category'],
    });
    if (!risk) throw new NotFoundException('Risk not found');
    return risk;
  }

  async update(
    id: string,
    tenantId: string,
    userId: string,
    dto: UpdateRiskDto,
  ): Promise<Risk> {
    const risk = await this.findOne(id, tenantId);

    // Optimistic locking check
    if (dto.version !== undefined && risk.version !== dto.version) {
      throw new ConflictException(
        `Record version mismatch. Current version is ${risk.version}, received ${dto.version}. Please refresh and try again.`,
      );
    }

    if (dto.category_id) {
      const category = await this.categoryRepo.findOne({
        where: { id: dto.category_id, tenantId },
      });
      if (!category) throw new BadRequestException('Invalid category ID');
    }

    const { version, ...rest } = dto;
    const updateData: Partial<Risk> = {
      ...rest,
      updatedBy: userId,
    };

    Object.assign(risk, updateData);

    let saved: Risk;
    try {
      saved = await this.riskRepo.save(risk);
    } catch (err: any) {
      if (err.name === 'OptimisticLockVersionMismatchError') {
        throw new ConflictException(
          'Optimistic locking conflict. The record has been modified by another user.',
        );
      }
      throw err;
    }

    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_UPDATED,
      targetType: 'risk',
      targetId: id,
      meta: {
        title: saved.title,
        changes: Object.keys(dto),
      },
    });

    return saved;
  }

  async remove(id: string, tenantId: string, userId: string): Promise<void> {
    const risk = await this.findOne(id, tenantId);

    // Soft delete
    risk.deletedAt = new Date();
    await this.riskRepo.save(risk);

    await this.activityLogService.logEvent({
      tenantId,
      userId,
      action: ActivityEvent.RECORD_ARCHIVED,
      targetType: 'risk',
      targetId: id,
      meta: {
        title: risk.title,
        deletedBy: userId,
      },
    });
  }
}
