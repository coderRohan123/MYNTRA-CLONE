import { Controller, ValidationPipe, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NotificationService } from './notification.service';

@Controller()
@UsePipes(new ValidationPipe({ transform: true }))
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  // Send notification
  @MessagePattern({ cmd: 'send-notification' })
  async sendNotification(@Payload() data: {
    userId: string;
    eventType: string;
    title?: string;
    message: string;
    data?: any;
    channels?: ('email' | 'sms' | 'push')[];
  }) {
    return this.notificationService.sendNotification(data);
  }

  // Send email notification
  @MessagePattern({ cmd: 'send-email' })
  async sendEmail(@Payload() data: { to: string; subject: string; body: string }) {
    await this.notificationService.sendEmail(data);
    return { message: 'Email sent successfully' };
  }

  // Send SMS notification
  @MessagePattern({ cmd: 'send-sms' })
  async sendSMS(@Payload() data: { to: string; message: string }) {
    await this.notificationService.sendSMS(data);
    return { message: 'SMS sent successfully' };
  }

  // Send push notification
  @MessagePattern({ cmd: 'send-push' })
  async sendPushNotification(@Payload() data: {
    userId: string;
    title: string;
    body: string;
    data?: any;
  }) {
    await this.notificationService.sendPushNotification(data);
    return { message: 'Push notification sent successfully' };
  }

  // Get user notifications
  @MessagePattern({ cmd: 'get-user-notifications' })
  async getUserNotifications(@Payload() data: { userId: string }) {
    return this.notificationService.getUserNotifications(data.userId);
  }

  // Get notification by ID
  @MessagePattern({ cmd: 'get-notification-by-id' })
  async getNotificationById(@Payload() data: { notificationId: string }) {
    return this.notificationService.getNotificationById(data.notificationId);
  }

  // Mark notification as read
  @MessagePattern({ cmd: 'mark-notification-read' })
  async markAsRead(@Payload() data: { notificationId: string; userId: string }) {
    await this.notificationService.markAsRead(data.notificationId, data.userId);
    return { message: 'Notification marked as read' };
  }

  // Get unread count
  @MessagePattern({ cmd: 'get-unread-count' })
  async getUnreadCount(@Payload() data: { userId: string }) {
    return this.notificationService.getUnreadCount(data.userId);
  }

  // Get notification statistics
  @MessagePattern({ cmd: 'get-notification-stats' })
  async getNotificationStats(@Payload() data: { userId?: string }) {
    return this.notificationService.getNotificationStats(data.userId);
  }

  // Send bulk notifications
  @MessagePattern({ cmd: 'send-bulk-notifications' })
  async sendBulkNotifications(@Payload() data: {
    userIds: string[];
    eventType: string;
    title?: string;
    message: string;
    data?: any;
    channels?: ('email' | 'sms' | 'push')[];
  }) {
    return this.notificationService.sendBulkNotifications(data.userIds, {
      eventType: data.eventType,
      title: data.title,
      message: data.message,
      data: data.data,
      channels: data.channels,
    });
  }

  // Get all notifications (admin)
  @MessagePattern({ cmd: 'get-all-notifications' })
  async getAllNotifications() {
    return this.notificationService.getAllNotifications();
  }
}
