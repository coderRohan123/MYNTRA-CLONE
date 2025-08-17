import { PaymentService } from './payment.service';
import { PaymentMethod, PaymentProvider } from './entities/payment.entity';
export declare class PaymentController {
    private readonly paymentService;
    constructor(paymentService: PaymentService);
    createPayment(data: {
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
    }): Promise<import("./entities/payment.entity").Payment>;
    processPayment(data: {
        paymentId: string;
        paymentIntentId?: string;
        transactionId?: string;
        paymentDetails?: any;
    }): Promise<import("./entities/payment.entity").Payment>;
    getPaymentById(data: {
        paymentId: string;
    }): Promise<import("./entities/payment.entity").Payment | null>;
    getPaymentByOrderId(data: {
        orderId: string;
    }): Promise<import("./entities/payment.entity").Payment | null>;
    getUserPayments(data: {
        userId: string;
    }): Promise<import("./entities/payment.entity").Payment[]>;
    refundPayment(data: {
        paymentId: string;
        amount?: number;
        reason?: string;
        metadata?: any;
    }): Promise<import("./entities/payment.entity").Payment>;
    cancelPayment(data: {
        paymentId: string;
    }): Promise<import("./entities/payment.entity").Payment>;
    getPaymentStats(data: {
        userId?: string;
    }): Promise<{
        total: number;
        completed: number;
        failed: number;
        pending: number;
        refunded: number;
        totalAmount: number;
        refundedAmount: number;
        netAmount: number;
    }>;
    getPaymentsByStatus(data: {
        status: string;
    }): Promise<import("./entities/payment.entity").Payment[]>;
    getPaymentsByDateRange(data: {
        startDate: Date;
        endDate: Date;
    }): Promise<import("./entities/payment.entity").Payment[]>;
    getAllPayments(): Promise<import("./entities/payment.entity").Payment[]>;
    updatePaymentStatus(data: {
        paymentId: string;
        status: string;
        reason?: string;
    }): Promise<import("./entities/payment.entity").Payment>;
    getPaymentMethods(): Promise<PaymentMethod[]>;
    getPaymentProviders(): Promise<PaymentProvider[]>;
    validatePaymentMethod(data: {
        method: PaymentMethod;
        amount: number;
    }): Promise<boolean>;
}
