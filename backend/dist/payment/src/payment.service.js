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
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const payment_entity_1 = require("./entities/payment.entity");
const microservices_1 = require("@nestjs/microservices");
let PaymentService = class PaymentService {
    paymentRepository;
    constructor(paymentRepository) {
        this.paymentRepository = paymentRepository;
    }
    async createPayment(dto) {
        try {
            if (dto.amount <= 0) {
                throw new microservices_1.RpcException('Payment amount must be greater than 0');
            }
            const existingPayment = await this.paymentRepository.findOne({
                where: { orderId: dto.orderId },
            });
            if (existingPayment) {
                throw new microservices_1.RpcException('Payment already exists for this order');
            }
            const payment = this.paymentRepository.create({
                userId: dto.userId,
                orderId: dto.orderId,
                amount: dto.amount,
                currency: dto.currency.toUpperCase(),
                paymentMethod: dto.paymentMethod,
                paymentProvider: dto.paymentProvider,
                billingAddress: dto.billingAddress,
                shippingAddress: dto.shippingAddress,
                description: dto.description,
                metadata: dto.metadata,
                status: payment_entity_1.PaymentStatus.COMPLETED,
                processedAt: new Date(),
            });
            return await this.paymentRepository.save(payment);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to create payment: ' + error.message);
        }
    }
    async processPayment(dto) {
        const payment = await this.getPaymentById(dto.paymentId);
        if (!payment) {
            throw new microservices_1.RpcException('Payment not found');
        }
        try {
            if (payment.status !== payment_entity_1.PaymentStatus.PENDING) {
                throw new microservices_1.RpcException('Payment is not in pending status');
            }
            payment.status = payment_entity_1.PaymentStatus.PROCESSING;
            payment.paymentIntentId = dto.paymentIntentId;
            payment.transactionId = dto.transactionId;
            payment.paymentDetails = dto.paymentDetails;
            await this.simulatePaymentProcessing(payment);
            return await this.paymentRepository.save(payment);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to process payment: ' + error.message);
        }
    }
    async simulatePaymentProcessing(payment) {
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            const isSuccess = Math.random() > 0.1;
            if (isSuccess) {
                payment.status = payment_entity_1.PaymentStatus.COMPLETED;
                payment.processedAt = new Date();
            }
            else {
                payment.status = payment_entity_1.PaymentStatus.FAILED;
                payment.failedAt = new Date();
                payment.failureReason = 'Payment processing failed';
            }
        }
        catch (error) {
            payment.status = payment_entity_1.PaymentStatus.FAILED;
            payment.failedAt = new Date();
            payment.failureReason = error.message;
        }
    }
    async getPaymentById(paymentId) {
        try {
            const payment = await this.paymentRepository.findOne({
                where: { id: paymentId },
            });
            return payment || null;
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get payment: ' + error.message);
        }
    }
    async getPaymentByOrderId(orderId) {
        try {
            const payment = await this.paymentRepository.findOne({
                where: { orderId },
            });
            return payment || null;
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get payment: ' + error.message);
        }
    }
    async getUserPayments(userId) {
        try {
            return await this.paymentRepository.find({
                where: { userId },
                order: { createdAt: 'DESC' },
            });
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get user payments: ' + error.message);
        }
    }
    async refundPayment(dto) {
        const payment = await this.getPaymentById(dto.paymentId);
        if (!payment) {
            throw new microservices_1.RpcException('Payment not found');
        }
        try {
            if (payment.status !== payment_entity_1.PaymentStatus.COMPLETED) {
                throw new microservices_1.RpcException('Payment must be completed to be refunded');
            }
            const refundAmount = dto.amount || payment.amount;
            const remainingAmount = payment.amount - payment.refundedAmount;
            if (refundAmount > remainingAmount) {
                throw new microservices_1.RpcException('Refund amount exceeds remaining amount');
            }
            payment.refundedAmount += refundAmount;
            payment.status = refundAmount >= payment.amount ? payment_entity_1.PaymentStatus.REFUNDED : payment_entity_1.PaymentStatus.PARTIALLY_REFUNDED;
            const refundRecord = {
                amount: refundAmount,
                reason: dto.reason || 'Customer request',
                timestamp: new Date(),
                metadata: dto.metadata,
            };
            payment.refundHistory = payment.refundHistory || [];
            payment.refundHistory.push(refundRecord);
            return await this.paymentRepository.save(payment);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to refund payment: ' + error.message);
        }
    }
    async cancelPayment(paymentId) {
        const payment = await this.getPaymentById(paymentId);
        if (!payment) {
            throw new microservices_1.RpcException('Payment not found');
        }
        try {
            if (payment.status !== payment_entity_1.PaymentStatus.PENDING && payment.status !== payment_entity_1.PaymentStatus.PROCESSING) {
                throw new microservices_1.RpcException('Payment cannot be cancelled in current status');
            }
            payment.status = payment_entity_1.PaymentStatus.CANCELLED;
            return await this.paymentRepository.save(payment);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to cancel payment: ' + error.message);
        }
    }
    async getPaymentStats(userId) {
        try {
            const queryBuilder = this.paymentRepository.createQueryBuilder('payment');
            if (userId) {
                queryBuilder.where('payment.userId = :userId', { userId });
            }
            const payments = await queryBuilder.getMany();
            const stats = {
                total: payments.length,
                completed: payments.filter(p => p.status === payment_entity_1.PaymentStatus.COMPLETED).length,
                failed: payments.filter(p => p.status === payment_entity_1.PaymentStatus.FAILED).length,
                pending: payments.filter(p => p.status === payment_entity_1.PaymentStatus.PENDING).length,
                refunded: payments.filter(p => p.status === payment_entity_1.PaymentStatus.REFUNDED || p.status === payment_entity_1.PaymentStatus.PARTIALLY_REFUNDED).length,
                totalAmount: payments.reduce((sum, p) => sum + Number(p.amount), 0),
                refundedAmount: payments.reduce((sum, p) => sum + Number(p.refundedAmount), 0),
                netAmount: 0,
            };
            stats.netAmount = stats.totalAmount - stats.refundedAmount;
            return stats;
        }
        catch (error) {
            return {
                total: 0,
                completed: 0,
                failed: 0,
                pending: 0,
                refunded: 0,
                totalAmount: 0,
                refundedAmount: 0,
                netAmount: 0,
            };
        }
    }
    async getPaymentsByStatus(status) {
        try {
            return await this.paymentRepository.find({
                where: { status },
                order: { createdAt: 'DESC' },
            });
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get payments by status: ' + error.message);
        }
    }
    async getPaymentsByDateRange(startDate, endDate) {
        try {
            return await this.paymentRepository
                .createQueryBuilder('payment')
                .where('payment.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
                .orderBy('payment.createdAt', 'DESC')
                .getMany();
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get payments by date range: ' + error.message);
        }
    }
    async getAllPayments() {
        try {
            return await this.paymentRepository.find({
                order: { createdAt: 'DESC' },
            });
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get all payments: ' + error.message);
        }
    }
    async updatePaymentStatus(paymentId, status, reason) {
        const payment = await this.getPaymentById(paymentId);
        if (!payment) {
            throw new microservices_1.RpcException('Payment not found');
        }
        try {
            payment.status = status;
            if (status === payment_entity_1.PaymentStatus.COMPLETED) {
                payment.processedAt = new Date();
            }
            else if (status === payment_entity_1.PaymentStatus.FAILED) {
                payment.failedAt = new Date();
                payment.failureReason = reason;
            }
            return await this.paymentRepository.save(payment);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to update payment status: ' + error.message);
        }
    }
    async getPaymentMethods() {
        return Object.values(payment_entity_1.PaymentMethod);
    }
    async getPaymentProviders() {
        return Object.values(payment_entity_1.PaymentProvider);
    }
    async validatePaymentMethod(method, amount) {
        try {
            switch (method) {
                case payment_entity_1.PaymentMethod.CREDIT_CARD:
                case payment_entity_1.PaymentMethod.DEBIT_CARD:
                    return amount > 0 && amount <= 10000;
                case payment_entity_1.PaymentMethod.BANK_TRANSFER:
                    return amount > 0 && amount <= 50000;
                case payment_entity_1.PaymentMethod.DIGITAL_WALLET:
                    return amount > 0 && amount <= 5000;
                case payment_entity_1.PaymentMethod.CRYPTO:
                    return amount > 0 && amount <= 100000;
                case payment_entity_1.PaymentMethod.CASH_ON_DELIVERY:
                    return amount > 0 && amount <= 1000;
                default:
                    return false;
            }
        }
        catch (error) {
            return false;
        }
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], PaymentService);
//# sourceMappingURL=payment.service.js.map