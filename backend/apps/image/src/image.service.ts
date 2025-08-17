import { Injectable, NotFoundException, BadRequestException, Logger, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Image, EntityType } from './entities/image.entity';
import { UploadImageDto, UploadProductImagesDto } from './dto/upload-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ImageService {
  private readonly logger = new Logger(ImageService.name);
  private readonly s3Client: S3Client;
  private readonly s3BucketName: string;

  constructor(
    @InjectRepository(Image)
    private readonly imageRepository: Repository<Image>,
    private readonly configService: ConfigService,
  ) {
    const region = this.configService.get<string>('AWS_S3_REGION');
    const bucket = this.configService.get<string>('AWS_S3_BUCKET_NAME');

    if (!region || !bucket) {
      throw new Error('AWS S3 Region and Bucket Name must be configured.');
    }

    this.s3Client = new S3Client({
      region: region,
      credentials: {
        accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID') || '',
        secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY') || '',
        sessionToken: this.configService.get<string>('AWS_SESSION_TOKEN') || undefined,
      },
    });
    this.s3BucketName = bucket;
  }

  async uploadImage(
    file: { originalname: string; mimetype: string; buffer: Buffer | string },
    dto: UploadImageDto,
  ): Promise<Image> {
    const { entityType, entityId, altText, isPrimary, caption, sortOrder } = dto;
    const { originalname, mimetype, buffer } = file;

    // Ensure buffer is a Buffer, decode if base64 string
    let uploadBuffer: Buffer;
    if (typeof buffer === 'string') {
      // If buffer is a base64 string, decode it
      uploadBuffer = Buffer.from(buffer, 'base64');
    } else {
      uploadBuffer = buffer;
    }

    const fileExtension = originalname.split('.').pop();
    const s3Key = `${entityType}/${entityId}/${uuidv4()}.${fileExtension}`;

    try {
      const command = new PutObjectCommand({
        Bucket: this.s3BucketName,
        Key: s3Key,
        Body: uploadBuffer,
        ContentType: mimetype,
      });
      await this.s3Client.send(command);
      this.logger.log(`Successfully uploaded image to S3 with key: ${s3Key}`);
    } catch (error) {
      this.logger.error(`Failed to upload image to S3: ${error.message}`, error.stack);
      throw new Error('Failed to upload image to S3.');
    }

    const imageUrl = `https://${this.s3BucketName}.s3.${this.configService.get<string>('AWS_S3_REGION')}.amazonaws.com/${s3Key}`;

    // Determine if this should be primary
    let shouldBePrimary = isPrimary || false;
    
    // If not explicitly set as primary, check if this should be the first primary image
    if (!shouldBePrimary) {
      const existingPrimary = await this.getPrimaryImage(entityType, entityId);
      if (!existingPrimary) {
        // No existing primary image, so make this one primary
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

  async deleteImage(imageId: string): Promise<void> {
    const image = await this.imageRepository.findOneBy({ id: imageId });
    if (!image) {
      throw new NotFoundException(`Image with ID "${imageId}" not found`);
    }

    const wasPrimary = image.isPrimary;
    const entityType = image.entityType;
    const entityId = image.entityId;

    try {
      const command = new DeleteObjectCommand({
        Bucket: this.s3BucketName,
        Key: image.s3Key,
      });
      await this.s3Client.send(command);
      this.logger.log(`Successfully deleted image from S3 with key: ${image.s3Key}`);
    } catch (error) {
      this.logger.error(`Failed to delete image from S3: ${error.message}`, error.stack);
      // Decide if you want to throw an error or just log and proceed.
      // For now, we'll log and proceed to delete the DB record.
    }

    await this.imageRepository.remove(image);

    // If the deleted image was primary, promote the next image to primary
    if (wasPrimary) {
      await this.promoteNextImageToPrimary(entityType, entityId);
    }
  }

  async getImagesByEntity(entityType: EntityType, entityId: string): Promise<Image[]> {
    return this.imageRepository.find({
      where: { 
        entityType, 
        entityId, 
        deletedAt: IsNull() 
      },
      order: { 
        isPrimary: 'DESC', 
        sortOrder: 'ASC', 
        createdAt: 'ASC' 
      }
    });
  }

  async getProductImages(productId: string): Promise<Image[]> {
    return this.getImagesByEntity(EntityType.PRODUCT, productId);
  }

  async getPrimaryImage(entityType: EntityType, entityId: string): Promise<Image | null> {
    return this.imageRepository.findOne({
      where: { 
        entityType, 
        entityId, 
        isPrimary: true, 
        deletedAt: IsNull() 
      }
    });
  }

  async getImageById(imageId: string): Promise<Image> {
    const image = await this.imageRepository.findOne({
      where: { id: imageId, deletedAt: IsNull() }
    });

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    return image;
  }

  async updateImage(imageId: string, updateImageDto: UpdateImageDto): Promise<Image> {
    const image = await this.getImageById(imageId);

    if (updateImageDto.isPrimary) {
      await this.clearPrimaryImage(image.entityType, image.entityId);
    }

    Object.assign(image, updateImageDto);
    return this.imageRepository.save(image);
  }

  async setPrimaryImage(imageId: string): Promise<Image> {
    const image = await this.getImageById(imageId);
    
    await this.clearPrimaryImage(image.entityType, image.entityId);
    
    image.isPrimary = true;
    return this.imageRepository.save(image);
  }

  private async clearPrimaryImage(entityType: EntityType, entityId: string): Promise<void> {
    await this.imageRepository.update(
      { entityType, entityId, isPrimary: true, deletedAt: IsNull() },
      { isPrimary: false }
    );
  }

  async deleteImagesByEntity(entityType: EntityType, entityId: string): Promise<void> {
    const images = await this.getImagesByEntity(entityType, entityId);

    for (const image of images) {
      await this.deleteImage(image.id);
    }
  }

  async getImagesByIds(imageIds: string[]): Promise<Image[]> {
    return this.imageRepository
      .createQueryBuilder('image')
      .where('image.id IN (:...imageIds)', { imageIds })
      .andWhere('image.deletedAt IS NULL')
      .orderBy('image.sortOrder', 'ASC')
      .getMany();
  }

  async searchImages(query: string, entityType?: EntityType): Promise<Image[]> {
    const qb = this.imageRepository
      .createQueryBuilder('image')
      .where('image.deletedAt IS NULL');

    if (query) {
      qb.andWhere(
        '(image.altText LIKE :query OR image.caption LIKE :query)',
        { query: `%${query}%` }
      );
    }
    
    if (entityType) {
      qb.andWhere('image.entityType = :entityType', { entityType });
    }

    return qb.getMany();
  }

  /*
  // NOTE: Commenting out due to unknown EntityType members causing type errors.
  // We can revisit this implementation once the Enum definition is clarified.
  async getImageStats(): Promise<{
    totalImages: number;
    imagesByType: Record<EntityType, number>;
    totalSize: number; // in bytes
    averageSize: number; // in bytes
  }> {
    const totalImages = await this.imageRepository.count({ where: { deletedAt: IsNull() }});
    const images = await this.imageRepository.find({ where: { deletedAt: IsNull() }});

    const totalSize = images.reduce((sum, image) => sum + (image.size || 0), 0);
    const averageSize = totalImages > 0 ? totalSize / totalImages : 0;

    const imagesByType = await this.imageRepository
      .createQueryBuilder('image')
      .select('image.entityType', 'type')
      .addSelect('COUNT(image.id)', 'count')
      .where('image.deletedAt IS NULL')
      .groupBy('image.entityType')
      .getRawMany();

    const stats: Record<EntityType, number> = {
      [EntityType.PRODUCT]: 0,
      [EntityType.USER]: 0,
      [EntityType.CATEGORY]: 0,
      [EntityType.VARIANT]: 0, // Assuming these are valid enum members
    };

    for (const row of imagesByType) {
      stats[row.type] = parseInt(row.count, 10);
    }

    return { totalImages, imagesByType: stats, totalSize, averageSize };
  }
  */

  async validateImageExists(imageId: string): Promise<boolean> {
    const image = await this.imageRepository.findOne({
      where: { id: imageId, deletedAt: IsNull() }
    });
    return !!image;
  }

  async validateImageBelongsToEntity(imageId: string, entityType: EntityType, entityId: string): Promise<boolean> {
    const image = await this.imageRepository.findOne({
      where: { 
        id: imageId, 
        entityType, 
        entityId, 
        deletedAt: IsNull() 
      }
    });
    return !!image;
  }

  async getPresignedUrl(s3Key: string, expiresIn = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.s3BucketName,
        Key: s3Key,
      });
      const url = await getSignedUrl(this.s3Client, command, { expiresIn });
      return url;
    } catch (error) {
      this.logger.error(`Failed to generate pre-signed URL for key ${s3Key}: ${error.message}`, error.stack);
      throw new Error('Could not generate pre-signed URL.');
    }
  }

  async uploadProductImages(
    files: Array<{ originalname: string; mimetype: string; buffer: Buffer }>,
    dto: UploadProductImagesDto,
  ): Promise<Image[]> {
    const { productId, altText, caption, sortOrder } = dto;
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided for upload.');
    }

    // Check if there are any existing images for this product
    const existingImages = await this.getProductImages(productId);
    const hasExistingPrimary = existingImages.some(img => img.isPrimary);

    const uploadedImages: Image[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Set the first image as primary if:
      // 1. It's the first image being uploaded AND
      // 2. There's no existing primary image for this product
      const isPrimaryImage = (i === 0 && !hasExistingPrimary);
      
      const imageDto: UploadImageDto = {
        entityId: productId,
        entityType: EntityType.PRODUCT,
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

  private async promoteNextImageToPrimary(entityType: EntityType, entityId: string): Promise<void> {
    // Find the next image to promote to primary (ordered by sortOrder, then createdAt)
    const nextImage = await this.imageRepository.findOne({
      where: { 
        entityType, 
        entityId, 
        deletedAt: IsNull() 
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
}
