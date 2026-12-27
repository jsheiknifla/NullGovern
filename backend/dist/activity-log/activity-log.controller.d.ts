import { ActivityLogService } from './activity-log.service';
import type { AuthenticatedUser } from '../common/interfaces';
export declare class ActivityLogController {
    private readonly activityLogService;
    constructor(activityLogService: ActivityLogService);
    getLogs(user: AuthenticatedUser, targetType?: string, targetId?: string): Promise<import("./entities/activity-log.entity").ActivityLog[]>;
}
