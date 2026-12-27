import { NotificationsService } from './notifications.service';
import type { AuthenticatedUser } from '../common/interfaces';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    getUnread(user: AuthenticatedUser): Promise<import("./notification.entity").Notification[]>;
    markRead(id: string, user: AuthenticatedUser): Promise<void>;
}
