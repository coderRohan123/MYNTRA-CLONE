export declare enum OrderStatus {
    PENDING = "pending",
    PAID = "paid",
    SHIPPED = "shipped",
    CANCELLED = "cancelled"
}
export declare class UpdateOrderStatusDto {
    orderId: string;
    status: OrderStatus;
}
