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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const image_service_1 = require("./image.service");
let ImageController = class ImageController {
    imageService;
    constructor(imageService) {
        this.imageService = imageService;
    }
    async uploadImage(data) {
        const buffer = Buffer.from(data.fileBase64, 'base64');
        const file = {
            ...data.fileMeta,
            buffer,
        };
        return this.imageService.uploadImage(file, data.dto);
    }
    async uploadProductImages(data) {
        const files = data.files.map(file => ({
            ...file,
            buffer: Buffer.from(file.buffer, 'base64'),
        }));
        return this.imageService.uploadProductImages(files, data.dto);
    }
    async getImage(data) {
        return this.imageService.getImageById(data.imageId);
    }
    async getImagesByEntity(data) {
        return this.imageService.getImagesByEntity(data.entityType, data.entityId);
    }
    async getProductImages(data) {
        return this.imageService.getProductImages(data.productId);
    }
    async getPrimaryImage(data) {
        return this.imageService.getPrimaryImage(data.entityType, data.entityId);
    }
    async getImagesByIds(data) {
        return this.imageService.getImagesByIds(data.imageIds);
    }
    async updateImage(data) {
        return this.imageService.updateImage(data.imageId, data.dto);
    }
    async setPrimaryImage(data) {
        return this.imageService.setPrimaryImage(data.imageId);
    }
    async deleteImage(data) {
        await this.imageService.deleteImage(data.imageId);
        return { message: 'Image deleted successfully' };
    }
    async deleteImagesByEntity(data) {
        await this.imageService.deleteImagesByEntity(data.entityType, data.entityId);
        return { message: 'Images deleted successfully' };
    }
    async searchImages(data) {
        return this.imageService.searchImages(data.query, data.entityType);
    }
    async validateImageExists(data) {
        return this.imageService.validateImageExists(data.imageId);
    }
    async validateImageBelongsToEntity(data) {
        return this.imageService.validateImageBelongsToEntity(data.imageId, data.entityType, data.entityId);
    }
};
exports.ImageController = ImageController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'upload-image' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "uploadImage", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'upload-product-images' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "uploadProductImages", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-image' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "getImage", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-images-by-entity' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "getImagesByEntity", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-product-images' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "getProductImages", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-primary-image' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "getPrimaryImage", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-images-by-ids' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "getImagesByIds", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-image' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "updateImage", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'set-primary-image' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "setPrimaryImage", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-image' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "deleteImage", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-images-by-entity' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "deleteImagesByEntity", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'search-images' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "searchImages", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'validate-image-exists' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "validateImageExists", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'validate-image-belongs-to-entity' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "validateImageBelongsToEntity", null);
exports.ImageController = ImageController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __metadata("design:paramtypes", [image_service_1.ImageService])
], ImageController);
//# sourceMappingURL=image.controller.js.map