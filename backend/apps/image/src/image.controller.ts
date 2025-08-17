import { Controller, ValidationPipe, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ImageService } from './image.service';
import { UploadImageDto, UploadProductImagesDto } from './dto/upload-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import { EntityType } from './entities/image.entity';

@Controller()
@UsePipes(new ValidationPipe({ transform: true }))
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  // Upload Message Handlers
  @MessagePattern({ cmd: 'upload-image' })
  async uploadImage(@Payload() data: { fileBase64: string; fileMeta: any; dto: UploadImageDto }) {
    // Decode base64 buffer and reconstruct file object
    const buffer = Buffer.from(data.fileBase64, 'base64');
    const file = {
      ...data.fileMeta,
      buffer,
    };
    return this.imageService.uploadImage(file as Express.Multer.File, data.dto);
  }

  @MessagePattern({ cmd: 'upload-product-images' })
  async uploadProductImages(@Payload() data: { files: any[]; dto: UploadProductImagesDto }) {
    // Decode each file's buffer from base64
    const files = data.files.map(file => ({
      ...file,
      buffer: Buffer.from(file.buffer, 'base64'),
    }));
    return this.imageService.uploadProductImages(files, data.dto);
  }

  // Retrieval Message Handlers
  @MessagePattern({ cmd: 'get-image' })
  async getImage(@Payload() data: { imageId: string }) {
    return this.imageService.getImageById(data.imageId);
  }

  @MessagePattern({ cmd: 'get-images-by-entity' })
  async getImagesByEntity(@Payload() data: { entityType: EntityType; entityId: string }) {
    return this.imageService.getImagesByEntity(data.entityType, data.entityId);
  }

  @MessagePattern({ cmd: 'get-product-images' })
  async getProductImages(@Payload() data: { productId: string }) {
    return this.imageService.getProductImages(data.productId);
  }

  @MessagePattern({ cmd: 'get-primary-image' })
  async getPrimaryImage(@Payload() data: { entityType: EntityType; entityId: string }) {
    return this.imageService.getPrimaryImage(data.entityType, data.entityId);
  }

  @MessagePattern({ cmd: 'get-images-by-ids' })
  async getImagesByIds(@Payload() data: { imageIds: string[] }) {
    return this.imageService.getImagesByIds(data.imageIds);
  }

  // Update Message Handlers
  @MessagePattern({ cmd: 'update-image' })
  async updateImage(@Payload() data: { imageId: string; dto: UpdateImageDto }) {
    return this.imageService.updateImage(data.imageId, data.dto);
  }

  @MessagePattern({ cmd: 'set-primary-image' })
  async setPrimaryImage(@Payload() data: { imageId: string }) {
    return this.imageService.setPrimaryImage(data.imageId);
  }

  // Delete Message Handlers
  @MessagePattern({ cmd: 'delete-image' })
  async deleteImage(@Payload() data: { imageId: string }) {
    await this.imageService.deleteImage(data.imageId);
    return { message: 'Image deleted successfully' };
  }

  @MessagePattern({ cmd: 'delete-images-by-entity' })
  async deleteImagesByEntity(@Payload() data: { entityType: EntityType; entityId: string }) {
    await this.imageService.deleteImagesByEntity(data.entityType, data.entityId);
    return { message: 'Images deleted successfully' };
  }

  // Search and Statistics Message Handlers
  @MessagePattern({ cmd: 'search-images' })
  async searchImages(@Payload() data: { query: string; entityType?: EntityType }) {
    return this.imageService.searchImages(data.query, data.entityType);
  }

  // @MessagePattern({ cmd: 'get-image-stats' })
  // async getImageStats() {
  //   return this.imageService.getImageStats();
  // }

  // Validation Message Handlers
  @MessagePattern({ cmd: 'validate-image-exists' })
  async validateImageExists(@Payload() data: { imageId: string }) {
    return this.imageService.validateImageExists(data.imageId);
  }

  @MessagePattern({ cmd: 'validate-image-belongs-to-entity' })
  async validateImageBelongsToEntity(@Payload() data: { 
    imageId: string; 
    entityType: EntityType; 
    entityId: string 
  }) {
    return this.imageService.validateImageBelongsToEntity(
      data.imageId, 
      data.entityType, 
      data.entityId
    );
  }

  // Utility Message Handlers
//   @MessagePattern({ cmd: 'get-optimized-url' })
//   async getOptimizedUrl(@Payload() data: { 
//     cloudinaryPublicId: string; 
//     options: {
//       width?: number;
//       height?: number;
//       quality?: string;
//       format?: string;
//     }
//   }) {
//     return this.imageService.getOptimizedUrl(data.cloudinaryPublicId, data.options);
//   }
 }
