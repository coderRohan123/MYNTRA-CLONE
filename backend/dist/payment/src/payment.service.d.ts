import { Repository } from 'typeorm';
import { Payment, PaymentStatus, PaymentMethod, PaymentProvider } from './entities/payment.entity';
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
export declare class PaymentService {
    private paymentRepository;
    constructor(paymentRepository: Repository<Payment>);
    createPayment(dto: CreatePaymentDto): Promise<Payment>;
    processPayment(dto: ProcessPaymentDto): Promise<Payment>;
    private simulatePaymentProcessing;
    getPaymentById(paymentId: string): Promise<Payment | null>;
    getPaymentByOrderId(orderId: string): Promise<Payment | null>;
    getUserPayments(userId: string): Promise<Payment[]>;
    refundPayment(dto: RefundPaymentDto): Promise<Payment>;
    cancelPayment(paymentId: string): Promise<Payment>;
    getPaymentStats(userId?: string): Promise<{
        total: number;
        completed: number;
        failed: number;
        pending: number;
        refunded: number;
        totalAmount: number;
        refundedAmount: number;
        netAmount: number;
    }>;
    getPaymentsByStatus(status: PaymentStatus): Promise<Payment[]>;
    getPaymentsByDateRange(startDate: Date, endDate: Date): Promise<Payment[]>;
    getAllPayments(): Promise<Payment[]>;
    updatePaymentStatus(paymentId: string, status: PaymentStatus, reason?: string): Promise<Payment>;
    getPaymentMethods(): Promise<PaymentMethod[]>;
    getPaymentProviders(): Promise<PaymentProvider[]>;
    validatePaymentMethod(method: PaymentMethod, amount: number): Promise<boolean>;
}
