"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notification_entity_1 = require("./entities/notification.entity");
const microservices_1 = require("@nestjs/microservices");
let NotificationService = class NotificationService {
    notificationRepository;
    constructor(notificationRepository) {
        this.notificationRepository = notificationRepository;
    }
    async sendNotification(payload) {
        try {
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
            const channels = payload.channels || ['email'];
            const results = await Promise.allSettled(channels.map(channel => this.sendToChannel(channel, payload)));
            const hasFailures = results.some(result => result.status === 'rejected');
            const hasSuccesses = results.some(result => result.status === 'fulfilled');
            if (hasFailures && !hasSuccesses) {
                savedNotification.status = 'failed';
            }
            else if (hasSuccesses) {
                savedNotification.status = 'sent';
                savedNotification.sentAt = new Date();
            }
            await this.notificationRepository.save(savedNotification);
            return savedNotification;
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to send notification: ' + error.message);
        }
    }
    async sendToChannel(channel, payload) {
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
    async sendEmail(emailData) {
        try {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        catch (error) {
            throw new Error(`Email sending failed: ${error.message}`);
        }
    }
    async sendSMS(smsData) {
        try {
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        catch (error) {
            throw new Error(`SMS sending failed: ${error.message}`);
        }
    }
    async sendPushNotification(pushData) {
        try {
            await new Promise(resolve => setTimeout(resolve, 75));
        }
        catch (error) {
            throw new Error(`Push notification sending failed: ${error.message}`);
        }
    }
    async getUserNotifications(userId) {
        try {
            const [notifications, total] = await this.notificationRepository.findAndCount({
                where: { userId },
                order: { createdAt: 'DESC' },
            });
            return { notifications, total };
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get user notifications: ' + error.message);
        }
    }
    async getNotificationById(notificationId) {
        try {
            const notification = await this.notificationRepository.findOne({
                where: { id: notificationId },
            });
            if (!notification) {
                throw new microservices_1.RpcException('Notification not found');
            }
            return notification;
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to get notification: ' + error.message);
        }
    }
    async markAsRead(notificationId, userId) {
        try {
            const notification = await this.getNotificationById(notificationId);
            if (notification.userId !== userId) {
                throw new microservices_1.RpcException('You can only mark your own notifications as read');
            }
            const payload = notification.payload || {};
            payload.read = true;
            payload.readAt = new Date();
            notification.payload = payload;
            await this.notificationRepository.save(notification);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to mark notification as read: ' + error.message);
        }
    }
    async getUnreadCount(userId) {
        try {
            const notifications = await this.notificationRepository.find({
                where: { userId },
            });
            return notifications.filter(n => !n.payload?.read).length;
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get unread count: ' + error.message);
        }
    }
    async getNotificationStats(userId) {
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
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get notification stats: ' + error.message);
        }
    }
    async sendBulkNotifications(userIds, payload) {
        try {
            const notifications = [];
            for (const userId of userIds) {
                try {
                    const notification = await this.sendNotification({
                        ...payload,
                        userId,
                    });
                    notifications.push(notification);
                }
                catch (error) {
                    console.error(`Failed to send notification to user ${userId}:`, error);
                }
            }
            return notifications;
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to send bulk notifications: ' + error.message);
        }
    }
    async getAllNotifications() {
        try {
            return await this.notificationRepository.find({
                order: { createdAt: 'DESC' },
            });
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get all notifications: ' + error.message);
        }
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NotificationService);
//# sourceMappingURL=notification.service.js.map