export declare class Product {
    id: string;
    name: string;
    description?: string;
    basePrice: string;
    categoryId: string;
    subcategoryId?: string;
    isActive: boolean;
    slug?: string;
    metaTitle?: string;
    metaDescription?: string;
    viewCount: number;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
