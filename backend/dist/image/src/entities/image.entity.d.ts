export declare enum EntityType {
    PRODUCT = "product",
    CATEGORY = "category",
    USER = "user",
    VARIANT = "variant"
}
export declare class Image {
    id: string;
    entityType: EntityType;
    entityId: string;
    url: string;
    s3Key: string;
    altText?: string;
    caption?: string;
    isPrimary: boolean;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
