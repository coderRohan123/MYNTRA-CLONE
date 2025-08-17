export declare class UpdateDiscountDto {
    code?: string;
    type?: 'percentage' | 'fixed';
    value?: number;
    productId?: number;
    categoryId?: number;
    subcategoryId?: number;
    minPurchaseAmount?: number;
    usageLimit?: number;
    expiresAt?: string;
    perUserLimit?: number;
    maxUnitsPerItem?: number;
}
