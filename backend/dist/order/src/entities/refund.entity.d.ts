export declare class Refund {
    id: string;
    orderId: string;
    paymentId: string;
    amount: string;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected' | 'completed';
    createdAt: Date;
    updatedAt: Date;
}
