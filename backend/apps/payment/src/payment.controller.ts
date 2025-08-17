import { Controller, ValidationPipe, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PaymentService, CreatePaymentDto, ProcessPaymentDto, RefundPaymentDto } from './payment.service';
import { PaymentMethod, PaymentProvider } from './entities/payment.entity';

@Controller()
@UsePipes(new ValidationPipe({ transform: true }))
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // Create payment
  @MessagePattern({ cmd: 'create-payment' })
  async createPayment(@Payload() data: {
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
  }) {
    return this.paymentService.createPayment(data);
  }

  // Process payment
  @MessagePattern({ cmd: 'process-payment' })
  async processPayment(@Payload() data: {
    paymentId: string;
    paymentIntentId?: string;
    transactionId?: string;
    paymentDetails?: any;
  }) {
    return this.paymentService.processPayment(data);
  }

  // Get payment by ID
  @MessagePattern({ cmd: 'get-payment-by-id' })
  async getPaymentById(@Payload() data: { paymentId: string }) {
    return this.paymentService.getPaymentById(data.paymentId);
  }

  // Get payment by order ID
  @MessagePattern({ cmd: 'get-payment-by-order-id' })
  async getPaymentByOrderId(@Payload() data: { orderId: string }) {
    return this.paymentService.getPaymentByOrderId(data.orderId);
  }

  // Get user payments
  @MessagePattern({ cmd: 'get-user-payments' })
  async getUserPayments(@Payload() data: { userId: string }) {
    return this.paymentService.getUserPayments(data.userId);
  }

  // Refund payment
  @MessagePattern({ cmd: 'refund-payment' })
  async refundPayment(@Payload() data: {
    paymentId: string;
    amount?: number;
    reason?: string;
    metadata?: any;
  }) {
    return this.paymentService.refundPayment(data);
  }

  // Cancel payment
  @MessagePattern({ cmd: 'cancel-payment' })
  async cancelPayment(@Payload() data: { paymentId: string }) {
    return this.paymentService.cancelPayment(data.paymentId);
  }

  // Get payment statistics
  @MessagePattern({ cmd: 'get-payment-stats' })
  async getPaymentStats(@Payload() data: { userId?: string }) {
    const stats = await this.paymentService.getPaymentStats(data.userId);
    return stats;
  }

  // Get payments by status
  @MessagePattern({ cmd: 'get-payments-by-status' })
  async getPaymentsByStatus(@Payload() data: { status: string }) {
    return this.paymentService.getPaymentsByStatus(data.status as any);
  }

  // Get payments by date range
  @MessagePattern({ cmd: 'get-payments-by-date-range' })
  async getPaymentsByDateRange(@Payload() data: { startDate: Date; endDate: Date }) {
    return this.paymentService.getPaymentsByDateRange(data.startDate, data.endDate);
  }

  // Get all payments (admin)
  @MessagePattern({ cmd: 'get-all-payments' })
  async getAllPayments() {
    return this.paymentService.getAllPayments();
  }

  // Update payment status
  @MessagePattern({ cmd: 'update-payment-status' })
  async updatePaymentStatus(@Payload() data: {
    paymentId: string;
    status: string;
    reason?: string;
  }) {
    return this.paymentService.updatePaymentStatus(data.paymentId, data.status as any, data.reason);
  }

  // Get payment methods
  @MessagePattern({ cmd: 'get-payment-methods' })
  async getPaymentMethods() {
    return this.paymentService.getPaymentMethods();
  }

  // Get payment providers
  @MessagePattern({ cmd: 'get-payment-providers' })
  async getPaymentProviders() {
    return this.paymentService.getPaymentProviders();
  }

  // Validate payment method
  @MessagePattern({ cmd: 'validate-payment-method' })
  async validatePaymentMethod(@Payload() data: { method: PaymentMethod; amount: number }) {
    return this.paymentService.validatePaymentMethod(data.method, data.amount);
  }
}