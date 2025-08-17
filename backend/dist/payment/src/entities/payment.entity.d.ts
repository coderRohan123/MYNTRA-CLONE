export declare enum PaymentStatus {
    PENDING = "pending",
    PROCESSING = "processing",
    COMPLETED = "completed",
    FAILED = "failed",
    CANCELLED = "cancelled",
    REFUNDED = "refunded",
    PARTIALLY_REFUNDED = "partially_refunded"
}
export declare enum PaymentMethod {
    CREDIT_CARD = "credit_card",
    DEBIT_CARD = "debit_card",
    BANK_TRANSFER = "bank_transfer",
    DIGITAL_WALLET = "digital_wallet",
    CRYPTO = "crypto",
    CASH_ON_DELIVERY = "cash_on_delivery"
}
export declare enum PaymentProvider {
    STRIPE = "stripe",
    PAYPAL = "paypal",
    RAZORPAY = "razorpay",
    CASHFREE = "cashfree",
    PAYTM = "paytm",
    CUSTOM = "custom"
}
export declare class Payment {
    id: string;
    userId: string;
    orderId: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    paymentMethod: PaymentMethod;
    paymentProvider: PaymentProvider;
    transactionId?: string;
    paymentIntentId?: string;
    paymentDetails?: any;
    billingAddress?: any;
    shippingAddress?: any;
    description?: string;
    metadata?: any;
    refundedAmount: number;
    refundHistory?: any[];
    processedAt?: Date;
    failedAt?: Date;
    failureReason?: string;
    createdAt: Date;
    updatedAt: Date;
}
