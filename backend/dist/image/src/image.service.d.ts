import { Repository } from 'typeorm';
import { Image, EntityType } from './entities/image.entity';
import { UploadImageDto, UploadProductImagesDto } from './dto/upload-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import { ConfigService } from '@nestjs/config';
export declare class ImageService {
    private readonly imageRepository;
    private readonly configService;
    private readonly logger;
    private readonly s3Client;
    private readonly s3BucketName;
    constructor(imageRepository: Repository<Image>, configService: ConfigService);
    uploadImage(file: {
        originalname: string;
        mimetype: string;
        buffer: Buffer | string;
    }, dto: UploadImageDto): Promise<Image>;
    deleteImage(imageId: string): Promise<void>;
    getImagesByEntity(entityType: EntityType, entityId: string): Promise<Image[]>;
    getProductImages(productId: string): Promise<Image[]>;
    getPrimaryImage(entityType: EntityType, entityId: string): Promise<Image | null>;
    getImageById(imageId: string): Promise<Image>;
    updateImage(imageId: string, updateImageDto: UpdateImageDto): Promise<Image>;
    setPrimaryImage(imageId: string): Promise<Image>;
    private clearPrimaryImage;
    deleteImagesByEntity(entityType: EntityType, entityId: string): Promise<void>;
    getImagesByIds(imageIds: string[]): Promise<Image[]>;
    searchImages(query: string, entityType?: EntityType): Promise<Image[]>;
    validateImageExists(imageId: string): Promise<boolean>;
    validateImageBelongsToEntity(imageId: string, entityType: EntityType, entityId: string): Promise<boolean>;
    getPresignedUrl(s3Key: string, expiresIn?: number): Promise<string>;
    uploadProductImages(files: Array<{
        originalname: string;
        mimetype: string;
        buffer: Buffer;
    }>, dto: UploadProductImagesDto): Promise<Image[]>;
    private promoteNextImageToPrimary;
}
