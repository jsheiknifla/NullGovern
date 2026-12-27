import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';
import { ActivityLogEntry } from '../common/interfaces';

@Injectable()
export class ActivityLogService {
  constructor(
    @InjectRepository(ActivityLog)
    private readonly logRepo: Repository<ActivityLog>,
  ) {}

  async logEvent(entry: ActivityLogEntry): Promise<ActivityLog> {
    return this.logRepo.save(this.logRepo.create(entry));
  }

  async getLogsForTarget(tenantId: string, targetType: string, targetId: string): Promise<ActivityLog[]> {
    return this.logRepo.find({
      where: { tenantId, targetType, targetId },
      order: { timestamp: 'DESC' },
      take: 100,
    });
  }

  async getRecentLogs(tenantId: string, limit = 50): Promise<ActivityLog[]> {
    return this.logRepo.find({
      where: { tenantId },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }
}
