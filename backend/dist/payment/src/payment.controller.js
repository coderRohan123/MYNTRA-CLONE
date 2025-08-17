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
exports.PaymentController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const payment_service_1 = require("./payment.service");
let PaymentController = class PaymentController {
    paymentService;
    constructor(paymentService) {
        this.paymentService = paymentService;
    }
    async createPayment(data) {
        return this.paymentService.createPayment(data);
    }
    async processPayment(data) {
        return this.paymentService.processPayment(data);
    }
    async getPaymentById(data) {
        return this.paymentService.getPaymentById(data.paymentId);
    }
    async getPaymentByOrderId(data) {
        return this.paymentService.getPaymentByOrderId(data.orderId);
    }
    async getUserPayments(data) {
        return this.paymentService.getUserPayments(data.userId);
    }
    async refundPayment(data) {
        return this.paymentService.refundPayment(data);
    }
    async cancelPayment(data) {
        return this.paymentService.cancelPayment(data.paymentId);
    }
    async getPaymentStats(data) {
        const stats = await this.paymentService.getPaymentStats(data.userId);
        return stats;
    }
    async getPaymentsByStatus(data) {
        return this.paymentService.getPaymentsByStatus(data.status);
    }
    async getPaymentsByDateRange(data) {
        return this.paymentService.getPaymentsByDateRange(data.startDate, data.endDate);
    }
    async getAllPayments() {
        return this.paymentService.getAllPayments();
    }
    async updatePaymentStatus(data) {
        return this.paymentService.updatePaymentStatus(data.paymentId, data.status, data.reason);
    }
    async getPaymentMethods() {
        return this.paymentService.getPaymentMethods();
    }
    async getPaymentProviders() {
        return this.paymentService.getPaymentProviders();
    }
    async validatePaymentMethod(data) {
        return this.paymentService.validatePaymentMethod(data.method, data.amount);
    }
};
exports.PaymentController = PaymentController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-payment' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "createPayment", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'process-payment' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "processPayment", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-payment-by-id' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPaymentById", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-payment-by-order-id' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPaymentByOrderId", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-user-payments' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getUserPayments", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'refund-payment' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "refundPayment", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'cancel-payment' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "cancelPayment", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-payment-stats' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPaymentStats", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-payments-by-status' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPaymentsByStatus", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-payments-by-date-range' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPaymentsByDateRange", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-all-payments' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getAllPayments", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-payment-status' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "updatePaymentStatus", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-payment-methods' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPaymentMethods", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-payment-providers' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPaymentProviders", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'validate-payment-method' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "validatePaymentMethod", null);
exports.PaymentController = PaymentController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __metadata("design:paramtypes", [payment_service_1.PaymentService])
], PaymentController);
//# sourceMappingURL=payment.controller.js.map