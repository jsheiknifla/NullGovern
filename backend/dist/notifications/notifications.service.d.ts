import { Repository } from 'typeorm';
import { Notification } from './notification.entity';
import { INotificationService, NotificationPayload } from './notification.interface';
export declare class NotificationsService implements INotificationService {
    private readonly notifRepo;
    constructor(notifRepo: Repository<Notification>);
    send(payload: NotificationPayload): Promise<void>;
    sendBulk(payloads: NotificationPayload[]): Promise<void>;
    markRead(notificationId: string, userId: string): Promise<void>;
    getUnread(userId: string, tenantId: string): Promise<Notification[]>;
}
