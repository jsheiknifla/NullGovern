import { NotificationChannel, NotificationType } from './notification.interface';
export declare class Notification {
    id: string;
    tenantId: string;
    userId: string;
    title: string;
    message: string;
    type: NotificationType;
    channel: NotificationChannel;
    link: string;
    isRead: boolean;
    meta: Record<string, any>;
    createdAt: Date;
}
