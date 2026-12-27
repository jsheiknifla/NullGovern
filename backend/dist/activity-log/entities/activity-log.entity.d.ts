import { ActivityEvent } from '../../common/interfaces';
export declare class ActivityLog {
    id: string;
    tenantId: string;
    userId: string;
    action: ActivityEvent;
    targetType: string;
    targetId: string;
    timestamp: Date;
    meta: Record<string, any>;
}
