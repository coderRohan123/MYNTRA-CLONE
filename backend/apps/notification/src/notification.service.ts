import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { RpcException } from '@nestjs/microservices';

export interface NotificationPayload {
  userId: string;
  eventType: string;
  title?: string;
  message: string;
  data?: any;
  channels?: ('email' | 'sms' | 'push')[];
}

export interface EmailNotification {
  to: string;
  subject: string;
  body: string;
  html?: string;
}

export interface SMSNotification {
  to: string;
  message: string;
}

export interface PushNotification {
  userId: string;
  title: string;
  body: string;
  data?: any;
}

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  // Send notification
  async sendNotification(payload: NotificationPayload): Promise<Notification> {
    try {
      // Create notification record
      const notification = this.notificationRepository.create({
        userId: payload.userId,
        eventType: payload.eventType,
        payload: {
          title: payload.title,
          message: payload.message,
          data: payload.data,
          channels: payload.channels || ['email'],
        },
        status: 'pending',
      });

      const savedNotification = await this.notificationRepository.save(notification);

      // Send through specified channels
      const channels = payload.channels || ['email'];
      const results = await Promise.allSettled(
        channels.map(channel => this.sendToChannel(channel, payload))
      );

      // Update notification status
      const hasFailures = results.some(result => result.status === 'rejected');
      const hasSuccesses = results.some(result => result.status === 'fulfilled');

      if (hasFailures && !hasSuccesses) {
        savedNotification.status = 'failed';
      } else if (hasSuccesses) {
        savedNotification.status = 'sent';
        savedNotification.sentAt = new Date();
      }

      await this.notificationRepository.save(savedNotification);
      return savedNotification;
    } catch (error) {
      throw new RpcException('Failed to send notification: ' + error.message);
    }
  }

  // Send to specific channel
  private async sendToChannel(channel: string, payload: NotificationPayload): Promise<void> {
    switch (channel) {
      case 'email':
        return this.sendEmail({
          to: `${payload.userId}@example.com`,
          subject: payload.title || 'Notification',
          body: payload.message,
        });
      case 'sms':
        return this.sendSMS({
          to: '+1234567890',
          message: payload.message,
        });
      case 'push':
        return this.sendPushNotification({
          userId: payload.userId,
          title: payload.title || 'Notification',
          body: payload.message,
          data: payload.data,
        });
      default:
        throw new Error(`Unsupported channel: ${channel}`);
    }
  }

  // Send email notification
  async sendEmail(emailData: { to: string; subject: string; body: string }): Promise<void> {
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      throw new Error(`Email sending failed: ${error.message}`);
    }
  }

  // Send SMS notification
  async sendSMS(smsData: { to: string; message: string }): Promise<void> {
    try {
      await new Promise(resolve => setTimeout(resolve, 50));
    } catch (error) {
      throw new Error(`SMS sending failed: ${error.message}`);
    }
  }

  // Send push notification
  async sendPushNotification(pushData: { userId: string; title: string; body: string; data?: any }): Promise<void> {
    try {
      await new Promise(resolve => setTimeout(resolve, 75));
    } catch (error) {
      throw new Error(`Push notification sending failed: ${error.message}`);
    }
  }

  // Get user notifications
  async getUserNotifications(userId: string): Promise<{
    notifications: Notification[];
    total: number;
  }> {
    try {
      const [notifications, total] = await this.notificationRepository.findAndCount({
        where: { userId },
        order: { createdAt: 'DESC' },
      });

      return { notifications, total };
    } catch (error) {
      throw new RpcException('Failed to get user notifications: ' + error.message);
    }
  }

  // Get notification by ID
  async getNotificationById(notificationId: string): Promise<Notification> {
    try {
      const notification = await this.notificationRepository.findOne({
        where: { id: notificationId },
      });

      if (!notification) {
        throw new RpcException('Notification not found');
      }

      return notification;
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to get notification: ' + error.message);
    }
  }

  // Mark notification as read
  async markAsRead(notificationId: string, userId: string): Promise<void> {
    try {
      const notification = await this.getNotificationById(notificationId);

      if (notification.userId !== userId) {
        throw new RpcException('You can only mark your own notifications as read');
      }

      const payload = notification.payload || {};
      payload.read = true;
      payload.readAt = new Date();

      notification.payload = payload;
      await this.notificationRepository.save(notification);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to mark notification as read: ' + error.message);
    }
  }

  // Get unread count
  async getUnreadCount(userId: string): Promise<number> {
    try {
      const notifications = await this.notificationRepository.find({
        where: { userId },
      });

      return notifications.filter(n => !n.payload?.read).length;
    } catch (error) {
      throw new RpcException('Failed to get unread count: ' + error.message);
    }
  }

  // Get notification statistics
  async getNotificationStats(userId?: string): Promise<{
    total: number;
    sent: number;
    failed: number;
    pending: number;
  }> {
    try {
      const queryBuilder = this.notificationRepository.createQueryBuilder('notification');

      if (userId) {
        queryBuilder.where('notification.userId = :userId', { userId });
      }

      const notifications = await queryBuilder.getMany();

      return {
        total: notifications.length,
        sent: notifications.filter(n => n.status === 'sent').length,
        failed: notifications.filter(n => n.status === 'failed').length,
        pending: notifications.filter(n => n.status === 'pending').length,
      };
    } catch (error) {
      throw new RpcException('Failed to get notification stats: ' + error.message);
    }
  }

  // Send bulk notifications
  async sendBulkNotifications(userIds: string[], payload: Omit<NotificationPayload, 'userId'>): Promise<Notification[]> {
    try {
      const notifications: Notification[] = [];

      for (const userId of userIds) {
        try {
          const notification = await this.sendNotification({
            ...payload,
            userId,
          });
          notifications.push(notification);
        } catch (error) {
          console.error(`Failed to send notification to user ${userId}:`, error);
        }
      }

      return notifications;
    } catch (error) {
      throw new RpcException('Failed to send bulk notifications: ' + error.message);
    }
  }

  // Get all notifications (admin)
  async getAllNotifications(): Promise<Notification[]> {
    try {
      return await this.notificationRepository.find({
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new RpcException('Failed to get all notifications: ' + error.message);
    }
  }
}
