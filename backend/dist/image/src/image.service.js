"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ImageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const image_entity_1 = require("./entities/image.entity");
const config_1 = require("@nestjs/config");
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const uuid_1 = require("uuid");
let ImageService = ImageService_1 = class ImageService {
    imageRepository;
    configService;
    logger = new common_1.Logger(ImageService_1.name);
    s3Client;
    s3BucketName;
    constructor(imageRepository, configService) {
        this.imageRepository = imageRepository;
        this.configService = configService;
        const region = this.configService.get('AWS_S3_REGION');
        const bucket = this.configService.get('AWS_S3_BUCKET_NAME');
        if (!region || !bucket) {
            throw new Error('AWS S3 Region and Bucket Name must be configured.');
        }
        this.s3Client = new client_s3_1.S3Client({
            region: region,
            credentials: {
                accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID') || '',
                secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY') || '',
                sessionToken: this.configService.get('AWS_SESSION_TOKEN') || undefined,
            },
        });
        this.s3BucketName = bucket;
    }
    async uploadImage(file, dto) {
        const { entityType, entityId, altText, isPrimary, caption, sortOrder } = dto;
        const { originalname, mimetype, buffer } = file;
        let uploadBuffer;
        if (typeof buffer === 'string') {
            uploadBuffer = Buffer.from(buffer, 'base64');
        }
        else {
            uploadBuffer = buffer;
        }
        const fileExtension = originalname.split('.').pop();
        const s3Key = `${entityType}/${entityId}/${(0, uuid_1.v4)()}.${fileExtension}`;
        try {
            const command = new client_s3_1.PutObjectCommand({
                Bucket: this.s3BucketName,
                Key: s3Key,
                Body: uploadBuffer,
                ContentType: mimetype,
            });
            await this.s3Client.send(command);
            this.logger.log(`Successfully uploaded image to S3 with key: ${s3Key}`);
        }
        catch (error) {
            this.logger.error(`Failed to upload image to S3: ${error.message}`, error.stack);
            throw new Error('Failed to upload image to S3.');
        }
        const imageUrl = `https://${this.s3BucketName}.s3.${this.configService.get('AWS_S3_REGION')}.amazonaws.com/${s3Key}`;
        let shouldBePrimary = isPrimary || false;
        if (!shouldBePrimary) {
            const existingPrimary = await this.getPrimaryImage(entityType, entityId);
            if (!existingPrimary) {
                shouldBePrimary = true;
            }
        }
        if (shouldBePrimary) {
            await this.clearPrimaryImage(entityType, entityId);
        }
        const newImage = this.imageRepository.create({
            entityType,
            entityId,
            url: imageUrl,
            s3Key: s3Key,
            altText,
            isPrimary: shouldBePrimary,
            caption,
            sortOrder,
        });
        return this.imageRepository.save(newImage);
    }
    async deleteImage(imageId) {
        const image = await this.imageRepository.findOneBy({ id: imageId });
        if (!image) {
            throw new common_1.NotFoundException(`Image with ID "${imageId}" not found`);
        }
        const wasPrimary = image.isPrimary;
        const entityType = image.entityType;
        const entityId = image.entityId;
        try {
            const command = new client_s3_1.DeleteObjectCommand({
                Bucket: this.s3BucketName,
                Key: image.s3Key,
            });
            await this.s3Client.send(command);
            this.logger.log(`Successfully deleted image from S3 with key: ${image.s3Key}`);
        }
        catch (error) {
            this.logger.error(`Failed to delete image from S3: ${error.message}`, error.stack);
        }
        await this.imageRepository.remove(image);
        if (wasPrimary) {
            await this.promoteNextImageToPrimary(entityType, entityId);
        }
    }
    async getImagesByEntity(entityType, entityId) {
        return this.imageRepository.find({
            where: {
                entityType,
                entityId,
                deletedAt: (0, typeorm_2.IsNull)()
            },
            order: {
                isPrimary: 'DESC',
                sortOrder: 'ASC',
                createdAt: 'ASC'
            }
        });
    }
    async getProductImages(productId) {
        return this.getImagesByEntity(image_entity_1.EntityType.PRODUCT, productId);
    }
    async getPrimaryImage(entityType, entityId) {
        return this.imageRepository.findOne({
            where: {
                entityType,
                entityId,
                isPrimary: true,
                deletedAt: (0, typeorm_2.IsNull)()
            }
        });
    }
    async getImageById(imageId) {
        const image = await this.imageRepository.findOne({
            where: { id: imageId, deletedAt: (0, typeorm_2.IsNull)() }
        });
        if (!image) {
            throw new common_1.NotFoundException('Image not found');
        }
        return image;
    }
    async updateImage(imageId, updateImageDto) {
        const image = await this.getImageById(imageId);
        if (updateImageDto.isPrimary) {
            await this.clearPrimaryImage(image.entityType, image.entityId);
        }
        Object.assign(image, updateImageDto);
        return this.imageRepository.save(image);
    }
    async setPrimaryImage(imageId) {
        const image = await this.getImageById(imageId);
        await this.clearPrimaryImage(image.entityType, image.entityId);
        image.isPrimary = true;
        return this.imageRepository.save(image);
    }
    async clearPrimaryImage(entityType, entityId) {
        await this.imageRepository.update({ entityType, entityId, isPrimary: true, deletedAt: (0, typeorm_2.IsNull)() }, { isPrimary: false });
    }
    async deleteImagesByEntity(entityType, entityId) {
        const images = await this.getImagesByEntity(entityType, entityId);
        for (const image of images) {
            await this.deleteImage(image.id);
        }
    }
    async getImagesByIds(imageIds) {
        return this.imageRepository
            .createQueryBuilder('image')
            .where('image.id IN (:...imageIds)', { imageIds })
            .andWhere('image.deletedAt IS NULL')
            .orderBy('image.sortOrder', 'ASC')
            .getMany();
    }
    async searchImages(query, entityType) {
        const qb = this.imageRepository
            .createQueryBuilder('image')
            .where('image.deletedAt IS NULL');
        if (query) {
            qb.andWhere('(image.altText LIKE :query OR image.caption LIKE :query)', { query: `%${query}%` });
        }
        if (entityType) {
            qb.andWhere('image.entityType = :entityType', { entityType });
        }
        return qb.getMany();
    }
    async validateImageExists(imageId) {
        const image = await this.imageRepository.findOne({
            where: { id: imageId, deletedAt: (0, typeorm_2.IsNull)() }
        });
        return !!image;
    }
    async validateImageBelongsToEntity(imageId, entityType, entityId) {
        const image = await this.imageRepository.findOne({
            where: {
                id: imageId,
                entityType,
                entityId,
                deletedAt: (0, typeorm_2.IsNull)()
            }
        });
        return !!image;
    }
    async getPresignedUrl(s3Key, expiresIn = 3600) {
        try {
            const command = new client_s3_1.GetObjectCommand({
                Bucket: this.s3BucketName,
                Key: s3Key,
            });
            const url = await (0, s3_request_presigner_1.getSignedUrl)(this.s3Client, command, { expiresIn });
            return url;
        }
        catch (error) {
            this.logger.error(`Failed to generate pre-signed URL for key ${s3Key}: ${error.message}`, error.stack);
            throw new Error('Could not generate pre-signed URL.');
        }
    }
    async uploadProductImages(files, dto) {
        const { productId, altText, caption, sortOrder } = dto;
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('No files provided for upload.');
        }
        const existingImages = await this.getProductImages(productId);
        const hasExistingPrimary = existingImages.some(img => img.isPrimary);
        const uploadedImages = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const isPrimaryImage = (i === 0 && !hasExistingPrimary);
            const imageDto = {
                entityId: productId,
                entityType: image_entity_1.EntityType.PRODUCT,
                altText,
                caption,
                isPrimary: isPrimaryImage,
                sortOrder: sortOrder !== undefined ? sortOrder + i : existingImages.length + i,
            };
            const image = await this.uploadImage(file, imageDto);
            uploadedImages.push(image);
        }
        return uploadedImages;
    }
    async promoteNextImageToPrimary(entityType, entityId) {
        const nextImage = await this.imageRepository.findOne({
            where: {
                entityType,
                entityId,
                deletedAt: (0, typeorm_2.IsNull)()
            },
            order: {
                sortOrder: 'ASC',
                createdAt: 'ASC'
            }
        });
        if (nextImage) {
            nextImage.isPrimary = true;
            await this.imageRepository.save(nextImage);
            this.logger.log(`Promoted image ${nextImage.id} to primary for ${entityType} ${entityId}`);
        }
    }
};
exports.ImageService = ImageService;
exports.ImageService = ImageService = ImageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(image_entity_1.Image)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        config_1.ConfigService])
], ImageService);
//# sourceMappingURL=image.service.js.map