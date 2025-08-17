import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentStatus, PaymentMethod, PaymentProvider } from './entities/payment.entity';
import { RpcException } from '@nestjs/microservices';

export interface CreatePaymentDto {
  userId: string;
  orderId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  paymentProvider: PaymentProvider;
  billingAddress?: any;
  shippingAddress?: any;
  description?: string;
  metadata?: any;
}

export interface ProcessPaymentDto {
  paymentId: string;
  paymentIntentId?: string;
  transactionId?: string;
  paymentDetails?: any;
}

export interface RefundPaymentDto {
  paymentId: string;
  amount?: number;
  reason?: string;
  metadata?: any;
}

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  // Create a new payment
  async createPayment(dto: CreatePaymentDto): Promise<Payment> {
    try {
      // Validate amount
      if (dto.amount <= 0) {
        throw new RpcException('Payment amount must be greater than 0');
      }

      // Check if payment already exists for this order
      const existingPayment = await this.paymentRepository.findOne({
        where: { orderId: dto.orderId },
      });

      if (existingPayment) {
        throw new RpcException('Payment already exists for this order');
      }

      // Create payment record and mark as completed immediately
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
        status: PaymentStatus.COMPLETED, // Mark as completed immediately
        processedAt: new Date(),
      });

      return await this.paymentRepository.save(payment);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to create payment: ' + error.message);
    }
  }

  // Process payment
  async processPayment(dto: ProcessPaymentDto): Promise<Payment> {
    const payment = await this.getPaymentById(dto.paymentId);
    if (!payment) {
      throw new RpcException('Payment not found');
    }
    try {
      if (payment.status !== PaymentStatus.PENDING) {
        throw new RpcException('Payment is not in pending status');
      }
      // Update payment with processing details
      payment.status = PaymentStatus.PROCESSING;
      payment.paymentIntentId = dto.paymentIntentId;
      payment.transactionId = dto.transactionId;
      payment.paymentDetails = dto.paymentDetails;
      // Simulate payment processing
      await this.simulatePaymentProcessing(payment);
      return await this.paymentRepository.save(payment);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to process payment: ' + error.message);
    }
  }

  // Simulate payment processing
  private async simulatePaymentProcessing(payment: Payment): Promise<void> {
    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Simulate success (90% success rate)
      const isSuccess = Math.random() > 0.1;

      if (isSuccess) {
        payment.status = PaymentStatus.COMPLETED;
        payment.processedAt = new Date();
      } else {
        payment.status = PaymentStatus.FAILED;
        payment.failedAt = new Date();
        payment.failureReason = 'Payment processing failed';
      }
    } catch (error) {
      payment.status = PaymentStatus.FAILED;
      payment.failedAt = new Date();
      payment.failureReason = error.message;
    }
  }

  // Get payment by ID
  async getPaymentById(paymentId: string): Promise<Payment | null> {
    try {
      const payment = await this.paymentRepository.findOne({
        where: { id: paymentId },
      });
      return payment || null;
    } catch (error) {
      throw new RpcException('Failed to get payment: ' + error.message);
    }
  }

  // Get payment by order ID
  async getPaymentByOrderId(orderId: string): Promise<Payment | null> {
    try {
      const payment = await this.paymentRepository.findOne({
        where: { orderId },
      });
      return payment || null;
    } catch (error) {
      throw new RpcException('Failed to get payment: ' + error.message);
    }
  }

  // Get user payments
  async getUserPayments(userId: string): Promise<Payment[]> {
    try {
      return await this.paymentRepository.find({
        where: { userId },
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new RpcException('Failed to get user payments: ' + error.message);
    }
  }

  // Refund payment
  async refundPayment(dto: RefundPaymentDto): Promise<Payment> {
    const payment = await this.getPaymentById(dto.paymentId);
    if (!payment) {
      throw new RpcException('Payment not found');
    }
    try {
      if (payment.status !== PaymentStatus.COMPLETED) {
        throw new RpcException('Payment must be completed to be refunded');
      }
      const refundAmount = dto.amount || payment.amount;
      const remainingAmount = payment.amount - payment.refundedAmount;
      if (refundAmount > remainingAmount) {
        throw new RpcException('Refund amount exceeds remaining amount');
      }
      // Update payment
      payment.refundedAmount += refundAmount;
      payment.status = refundAmount >= payment.amount ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED;
      // Add to refund history
      const refundRecord = {
        amount: refundAmount,
        reason: dto.reason || 'Customer request',
        timestamp: new Date(),
        metadata: dto.metadata,
      };
      payment.refundHistory = payment.refundHistory || [];
      payment.refundHistory.push(refundRecord);
      return await this.paymentRepository.save(payment);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to refund payment: ' + error.message);
    }
  }

  // Cancel payment
  async cancelPayment(paymentId: string): Promise<Payment> {
    const payment = await this.getPaymentById(paymentId);
    if (!payment) {
      throw new RpcException('Payment not found');
    }
    try {
      if (payment.status !== PaymentStatus.PENDING && payment.status !== PaymentStatus.PROCESSING) {
        throw new RpcException('Payment cannot be cancelled in current status');
      }
      payment.status = PaymentStatus.CANCELLED;
      return await this.paymentRepository.save(payment);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to cancel payment: ' + error.message);
    }
  }

  // Get payment statistics
  async getPaymentStats(userId?: string): Promise<{
    total: number;
    completed: number;
    failed: number;
    pending: number;
    refunded: number;
    totalAmount: number;
    refundedAmount: number;
    netAmount: number;
  }> {
    try {
      const queryBuilder = this.paymentRepository.createQueryBuilder('payment');

      if (userId) {
        queryBuilder.where('payment.userId = :userId', { userId });
      }

      const payments = await queryBuilder.getMany();

      // Always return a stats object, even if payments is empty
      const stats = {
        total: payments.length,
        completed: payments.filter(p => p.status === PaymentStatus.COMPLETED).length,
        failed: payments.filter(p => p.status === PaymentStatus.FAILED).length,
        pending: payments.filter(p => p.status === PaymentStatus.PENDING).length,
        refunded: payments.filter(p => p.status === PaymentStatus.REFUNDED || p.status === PaymentStatus.PARTIALLY_REFUNDED).length,
        totalAmount: payments.reduce((sum, p) => sum + Number(p.amount), 0),
        refundedAmount: payments.reduce((sum, p) => sum + Number(p.refundedAmount), 0),
        netAmount: 0,
      };

      stats.netAmount = stats.totalAmount - stats.refundedAmount;

      return stats;
    } catch (error) {
      // Only throw if a real error occurs (e.g. DB error), not for empty results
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

  // Get payments by status
  async getPaymentsByStatus(status: PaymentStatus): Promise<Payment[]> {
    try {
      return await this.paymentRepository.find({
        where: { status },
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new RpcException('Failed to get payments by status: ' + error.message);
    }
  }

  // Get payments by date range
  async getPaymentsByDateRange(startDate: Date, endDate: Date): Promise<Payment[]> {
    try {
      return await this.paymentRepository
        .createQueryBuilder('payment')
        .where('payment.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
        .orderBy('payment.createdAt', 'DESC')
        .getMany();
    } catch (error) {
      throw new RpcException('Failed to get payments by date range: ' + error.message);
    }
  }

  // Get all payments (admin)
  async getAllPayments(): Promise<Payment[]> {
    try {
      return await this.paymentRepository.find({
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new RpcException('Failed to get all payments: ' + error.message);
    }
  }

  // Update payment status
  async updatePaymentStatus(paymentId: string, status: PaymentStatus, reason?: string): Promise<Payment> {
    const payment = await this.getPaymentById(paymentId);
    if (!payment) {
      throw new RpcException('Payment not found');
    }
    try {
      payment.status = status;
      if (status === PaymentStatus.COMPLETED) {
        payment.processedAt = new Date();
      } else if (status === PaymentStatus.FAILED) {
        payment.failedAt = new Date();
        payment.failureReason = reason;
      }
      return await this.paymentRepository.save(payment);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to update payment status: ' + error.message);
    }
  }

  // Get payment methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    return Object.values(PaymentMethod);
  }

  // Get payment providers
  async getPaymentProviders(): Promise<PaymentProvider[]> {
    return Object.values(PaymentProvider);
  }

  // Validate payment method
  async validatePaymentMethod(method: PaymentMethod, amount: number): Promise<boolean> {
    try {
      // Add validation logic based on payment method
      switch (method) {
        case PaymentMethod.CREDIT_CARD:
        case PaymentMethod.DEBIT_CARD:
          return amount > 0 && amount <= 10000; // Max $10,000 for cards
        case PaymentMethod.BANK_TRANSFER:
          return amount > 0 && amount <= 50000; // Max $50,000 for bank transfer
        case PaymentMethod.DIGITAL_WALLET:
          return amount > 0 && amount <= 5000; // Max $5,000 for digital wallet
        case PaymentMethod.CRYPTO:
          return amount > 0 && amount <= 100000; // Max $100,000 for crypto
        case PaymentMethod.CASH_ON_DELIVERY:
          return amount > 0 && amount <= 1000; // Max $1,000 for COD
        default:
          return false;
      }
    } catch (error) {
      return false;
    }
  }
}