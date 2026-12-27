export declare enum NotificationChannel {
    IN_APP = "in_app",
    EMAIL = "email",
    WEBHOOK = "webhook"
}
export declare enum NotificationType {
    INFO = "info",
    SUCCESS = "success",
    WARNING = "warning",
    ERROR = "error"
}
export interface NotificationPayload {
    tenantId: string;
    userId: string;
    title: string;
    message: string;
    type: NotificationType;
    channel: NotificationChannel;
    link?: string;
    meta?: Record<string, any>;
}
export interface INotificationService {
    send(payload: NotificationPayload): Promise<void>;
    sendBulk(payloads: NotificationPayload[]): Promise<void>;
    markRead(notificationId: string, userId: string): Promise<void>;
    getUnread(userId: string, tenantId: string): Promise<any[]>;
}
