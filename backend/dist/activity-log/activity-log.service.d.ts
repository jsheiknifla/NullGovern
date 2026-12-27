import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';
import { ActivityLogEntry } from '../common/interfaces';
export declare class ActivityLogService {
    private readonly logRepo;
    constructor(logRepo: Repository<ActivityLog>);
    logEvent(entry: ActivityLogEntry): Promise<ActivityLog>;
    getLogsForTarget(tenantId: string, targetType: string, targetId: string): Promise<ActivityLog[]>;
    getRecentLogs(tenantId: string, limit?: number): Promise<ActivityLog[]>;
}
