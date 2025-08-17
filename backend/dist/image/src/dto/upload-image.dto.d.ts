import { EntityType } from '../entities/image.entity';
export declare class UploadImageDto {
    entityId: string;
    entityType: EntityType;
    altText?: string;
    caption?: string;
    isPrimary?: boolean;
    sortOrder?: number;
}
export declare class UploadProductImagesDto {
    productId: string;
    altText?: string;
    caption?: string;
    isPrimary?: boolean;
    sortOrder?: number;
}
