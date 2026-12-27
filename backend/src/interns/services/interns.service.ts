import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Intern, InternshipStatus, CertificateStatus } from '../entities/intern.entity';
import { CreateInternDto, UpdateInternDto } from '../dto/intern.dto';
import { ActivityLogService } from '../../activity-log/activity-log.service';
import { ActivityEvent } from '../../common/interfaces';

@Injectable()
export class InternsService {
  constructor(
    @InjectRepository(Intern)
    private readonly internRepo: Repository<Intern>,
    private readonly activityLogService: ActivityLogService,
  ) {}

  async create(tenantId: string, userId: string, dto: CreateInternDto): Promise<Intern> {
    const intern = this.internRepo.create({
      ...dto,
      tenantId,
      createdBy: userId,
      updatedBy: userId,
    });
    const saved = await this.internRepo.save(intern);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_CREATED, targetType: 'intern', targetId: saved.id, meta: { internName: saved.internName } });
    return saved;
  }

  async findAll(tenantId: string): Promise<Intern[]> {
    return this.internRepo.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, tenantId: string): Promise<Intern> {
    const intern = await this.internRepo.findOne({
      where: { id, tenantId },
    });
    if (!intern) {
      throw new NotFoundException('Intern not found');
    }
    return intern;
  }

  async update(id: string, tenantId: string, userId: string, dto: UpdateInternDto): Promise<Intern> {
    const intern = await this.findOne(id, tenantId);
    Object.assign(intern, {
      ...dto,
      updatedBy: userId,
    });
    const saved = await this.internRepo.save(intern);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_UPDATED, targetType: 'intern', targetId: saved.id });
    return saved;
  }

  async remove(id: string, tenantId: string, userId: string): Promise<void> {
    const intern = await this.findOne(id, tenantId);
    await this.internRepo.softRemove(intern);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_ARCHIVED, targetType: 'intern', targetId: id });
  }

  async count(tenantId: string): Promise<number> {
    return this.internRepo.count({ where: { tenantId } });
  }

  async countActive(tenantId: string): Promise<number> {
    return this.internRepo.count({ where: { tenantId, internshipStatus: InternshipStatus.ACTIVE } });
  }

  async getDashboardStats(tenantId: string) {
    const [active, completed, pendingCertificates] = await Promise.all([
      this.internRepo.count({ where: { tenantId, internshipStatus: InternshipStatus.ACTIVE } }),
      this.internRepo.count({ where: { tenantId, internshipStatus: InternshipStatus.COMPLETED } }),
      this.internRepo.count({ where: { tenantId, certificateStatus: CertificateStatus.PENDING } }),
    ]);
    return { active, completed, pendingCertificates };
  }
}
