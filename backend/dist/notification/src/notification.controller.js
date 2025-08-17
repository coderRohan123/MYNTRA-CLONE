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
exports.NotificationController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const notification_service_1 = require("./notification.service");
let NotificationController = class NotificationController {
    notificationService;
    constructor(notificationService) {
        this.notificationService = notificationService;
    }
    async sendNotification(data) {
        return this.notificationService.sendNotification(data);
    }
    async sendEmail(data) {
        await this.notificationService.sendEmail(data);
        return { message: 'Email sent successfully' };
    }
    async sendSMS(data) {
        await this.notificationService.sendSMS(data);
        return { message: 'SMS sent successfully' };
    }
    async sendPushNotification(data) {
        await this.notificationService.sendPushNotification(data);
        return { message: 'Push notification sent successfully' };
    }
    async getUserNotifications(data) {
        return this.notificationService.getUserNotifications(data.userId);
    }
    async getNotificationById(data) {
        return this.notificationService.getNotificationById(data.notificationId);
    }
    async markAsRead(data) {
        await this.notificationService.markAsRead(data.notificationId, data.userId);
        return { message: 'Notification marked as read' };
    }
    async getUnreadCount(data) {
        return this.notificationService.getUnreadCount(data.userId);
    }
    async getNotificationStats(data) {
        return this.notificationService.getNotificationStats(data.userId);
    }
    async sendBulkNotifications(data) {
        return this.notificationService.sendBulkNotifications(data.userIds, {
            eventType: data.eventType,
            title: data.title,
            message: data.message,
            data: data.data,
            channels: data.channels,
        });
    }
    async getAllNotifications() {
        return this.notificationService.getAllNotifications();
    }
};
exports.NotificationController = NotificationController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'send-notification' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "sendNotification", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'send-email' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "sendEmail", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'send-sms' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "sendSMS", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'send-push' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "sendPushNotification", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-user-notifications' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "getUserNotifications", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-notification-by-id' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "getNotificationById", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'mark-notification-read' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "markAsRead", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-unread-count' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "getUnreadCount", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-notification-stats' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "getNotificationStats", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'send-bulk-notifications' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "sendBulkNotifications", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-all-notifications' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "getAllNotifications", null);
exports.NotificationController = NotificationController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __metadata("design:paramtypes", [notification_service_1.NotificationService])
], NotificationController);
//# sourceMappingURL=notification.controller.js.map