import { ImageService } from './image.service';
import { UploadImageDto, UploadProductImagesDto } from './dto/upload-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import { EntityType } from './entities/image.entity';
export declare class ImageController {
    private readonly imageService;
    constructor(imageService: ImageService);
    uploadImage(data: {
        fileBase64: string;
        fileMeta: any;
        dto: UploadImageDto;
    }): Promise<import("./entities/image.entity").Image>;
    uploadProductImages(data: {
        files: any[];
        dto: UploadProductImagesDto;
    }): Promise<import("./entities/image.entity").Image[]>;
    getImage(data: {
        imageId: string;
    }): Promise<import("./entities/image.entity").Image>;
    getImagesByEntity(data: {
        entityType: EntityType;
        entityId: string;
    }): Promise<import("./entities/image.entity").Image[]>;
    getProductImages(data: {
        productId: string;
    }): Promise<import("./entities/image.entity").Image[]>;
    getPrimaryImage(data: {
        entityType: EntityType;
        entityId: string;
    }): Promise<import("./entities/image.entity").Image | null>;
    getImagesByIds(data: {
        imageIds: string[];
    }): Promise<import("./entities/image.entity").Image[]>;
    updateImage(data: {
        imageId: string;
        dto: UpdateImageDto;
    }): Promise<import("./entities/image.entity").Image>;
    setPrimaryImage(data: {
        imageId: string;
    }): Promise<import("./entities/image.entity").Image>;
    deleteImage(data: {
        imageId: string;
    }): Promise<{
        message: string;
    }>;
    deleteImagesByEntity(data: {
        entityType: EntityType;
        entityId: string;
    }): Promise<{
        message: string;
    }>;
    searchImages(data: {
        query: string;
        entityType?: EntityType;
    }): Promise<import("./entities/image.entity").Image[]>;
    validateImageExists(data: {
        imageId: string;
    }): Promise<boolean>;
    validateImageBelongsToEntity(data: {
        imageId: string;
        entityType: EntityType;
        entityId: string;
    }): Promise<boolean>;
}
