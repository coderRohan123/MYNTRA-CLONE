import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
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
export declare class NotificationService {
    private notificationRepository;
    constructor(notificationRepository: Repository<Notification>);
    sendNotification(payload: NotificationPayload): Promise<Notification>;
    private sendToChannel;
    sendEmail(emailData: {
        to: string;
        subject: string;
        body: string;
    }): Promise<void>;
    sendSMS(smsData: {
        to: string;
        message: string;
    }): Promise<void>;
    sendPushNotification(pushData: {
        userId: string;
        title: string;
        body: string;
        data?: any;
    }): Promise<void>;
    getUserNotifications(userId: string): Promise<{
        notifications: Notification[];
        total: number;
    }>;
    getNotificationById(notificationId: string): Promise<Notification>;
    markAsRead(notificationId: string, userId: string): Promise<void>;
    getUnreadCount(userId: string): Promise<number>;
    getNotificationStats(userId?: string): Promise<{
        total: number;
        sent: number;
        failed: number;
        pending: number;
    }>;
    sendBulkNotifications(userIds: string[], payload: Omit<NotificationPayload, 'userId'>): Promise<Notification[]>;
    getAllNotifications(): Promise<Notification[]>;
}
