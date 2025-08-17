export declare class ProductVariant {
    id: string;
    productId: string;
    sku?: string;
    price?: string;
    stockQuantity?: number;
    isActive: boolean;
    originalPrice?: string;
    isOnSale: boolean;
    soldCount: number;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
