declare class CreateOrderItemDto {
    productId: string;
    variantId: string;
    quantity: number;
}
export declare class CreateOrderDto {
    userId: string;
    shippingAddress: any;
    items: CreateOrderItemDto[];
    discountCode?: string;
}
export {};
