export declare class Order {
    id: string;
    userId: string;
    totalAmount: string;
    status: 'pending' | 'paid' | 'shipped' | 'cancelled';
    paymentStatus: 'pending' | 'paid' | 'failed';
    discountCode?: string;
    finalAmount?: string;
    shippingAddress?: any;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
