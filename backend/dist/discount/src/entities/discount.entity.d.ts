export declare class Discount {
    id: string;
    code: string;
    type: 'percentage' | 'fixed';
    value: string;
    productId?: string;
    categoryId?: string;
    minPurchaseAmount?: string;
    usageLimit?: number;
    usedCount: number;
    expiresAt?: Date;
    subcategoryId?: string;
    perUserLimit?: number;
    maxUnitsPerItem?: number;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
