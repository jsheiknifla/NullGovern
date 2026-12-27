import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './notification.entity';
import {
  INotificationService,
  NotificationPayload,
  NotificationChannel,
} from './notification.interface';

@Injectable()
export class NotificationsService implements INotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notifRepo: Repository<Notification>,
  ) {}

  async send(payload: NotificationPayload): Promise<void> {
    if (payload.channel === NotificationChannel.IN_APP) {
      await this.notifRepo.save(this.notifRepo.create(payload));
    }
    // TODO: route EMAIL channel to mailer, WEBHOOK to webhook dispatcher
  }

  async sendBulk(payloads: NotificationPayload[]): Promise<void> {
    await Promise.all(payloads.map((p) => this.send(p)));
  }

  async markRead(notificationId: string, userId: string): Promise<void> {
    await this.notifRepo.update({ id: notificationId, userId }, { isRead: true });
  }

  async getUnread(userId: string, tenantId: string): Promise<Notification[]> {
    return this.notifRepo.find({
      where: { userId, tenantId, isRead: false },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }
}
