import { NotificationService } from './notification.service';
export declare class NotificationController {
    private readonly notificationService;
    constructor(notificationService: NotificationService);
    sendNotification(data: {
        userId: string;
        eventType: string;
        title?: string;
        message: string;
        data?: any;
        channels?: ('email' | 'sms' | 'push')[];
    }): Promise<import("./entities/notification.entity").Notification>;
    sendEmail(data: {
        to: string;
        subject: string;
        body: string;
    }): Promise<{
        message: string;
    }>;
    sendSMS(data: {
        to: string;
        message: string;
    }): Promise<{
        message: string;
    }>;
    sendPushNotification(data: {
        userId: string;
        title: string;
        body: string;
        data?: any;
    }): Promise<{
        message: string;
    }>;
    getUserNotifications(data: {
        userId: string;
    }): Promise<{
        notifications: import("./entities/notification.entity").Notification[];
        total: number;
    }>;
    getNotificationById(data: {
        notificationId: string;
    }): Promise<import("./entities/notification.entity").Notification>;
    markAsRead(data: {
        notificationId: string;
        userId: string;
    }): Promise<{
        message: string;
    }>;
    getUnreadCount(data: {
        userId: string;
    }): Promise<number>;
    getNotificationStats(data: {
        userId?: string;
    }): Promise<{
        total: number;
        sent: number;
        failed: number;
        pending: number;
    }>;
    sendBulkNotifications(data: {
        userIds: string[];
        eventType: string;
        title?: string;
        message: string;
        data?: any;
        channels?: ('email' | 'sms' | 'push')[];
    }): Promise<import("./entities/notification.entity").Notification[]>;
    getAllNotifications(): Promise<import("./entities/notification.entity").Notification[]>;
}
