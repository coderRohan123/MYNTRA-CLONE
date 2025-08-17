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
exports.CatalogController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const catalog_service_1 = require("./catalog.service");
const dto_1 = require("./dto");
function isAdmin(user) {
    return user?.roles?.includes('admin');
}
let CatalogController = class CatalogController {
    catalogService;
    constructor(catalogService) {
        this.catalogService = catalogService;
    }
    async createProduct(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can create products');
        return this.catalogService.createProduct(data.dto);
    }
    async updateProduct(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can update products');
        return this.catalogService.updateProduct(data.productId, data.dto);
    }
    async deleteProduct(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can delete products');
        return this.catalogService.deleteProduct(data.productId);
    }
    async createCategory(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can create categories');
        return this.catalogService.createCategory(data.dto);
    }
    async updateCategory(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can update categories');
        return this.catalogService.updateCategory(data.categoryId, data.dto);
    }
    async deleteCategory(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can delete categories');
        return this.catalogService.deleteCategory(data.categoryId);
    }
    async createSubcategory(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can create subcategories');
        return this.catalogService.createSubcategory(data.dto);
    }
    async updateSubcategory(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can update subcategories');
        return this.catalogService.updateSubcategory(data.subcategoryId, data.dto);
    }
    async deleteSubcategory(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can delete subcategories');
        return this.catalogService.deleteSubcategory(data.subcategoryId);
    }
    async getProduct(data) {
        return this.catalogService.getProduct(data.productId);
    }
    async listProducts(data) {
        return this.catalogService.listProducts(data);
    }
    async getCategory(data) {
        return this.catalogService.getCategory(data.categoryId);
    }
    async listCategories() {
        return this.catalogService.listCategories();
    }
    async getSubcategory(data) {
        return this.catalogService.getSubcategory(data.subcategoryId);
    }
    async listSubcategories(data) {
        return this.catalogService.listSubcategories(data.categoryId);
    }
    async createProductVariant(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can create product variants');
        return this.catalogService.createProductVariant(data.dto);
    }
    async updateProductVariant(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can update product variants');
        return this.catalogService.updateProductVariant(data.dto);
    }
    async deleteProductVariant(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can delete product variants');
        return this.catalogService.deleteProductVariant(data.variantId);
    }
    async listProductVariants(data) {
        return this.catalogService.listProductVariants(data.productId);
    }
    async getProductVariant(data) {
        return this.catalogService.getProductVariant(data.variantId);
    }
    async createAttribute(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can create attributes');
        return this.catalogService.createAttribute(data.dto);
    }
    async createAttributeValue(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can create attribute values');
        return this.catalogService.createAttributeValue(data.dto);
    }
    async listAttributes() {
        return this.catalogService.listAttributes();
    }
    async listAttributeValues(data) {
        return this.catalogService.listAttributeValues(data.attributeId);
    }
    async assignAttributeToVariant(data) {
        if (!isAdmin(data.user))
            throw new common_1.ForbiddenException('Only admin can assign attributes to variants');
        return this.catalogService.assignAttributeToVariant(data.dto);
    }
    async getProductWithVariants(data) {
        return this.catalogService.getProductWithVariants(data.productId);
    }
    async searchProducts(data) {
        const productsWithImages = await this.catalogService.searchProducts(data.query);
        return { items: productsWithImages };
    }
    async getProductImage(data) {
        return this.catalogService.getProductImage(data.productId);
    }
    async getProductVariantImage(data) {
        return this.catalogService.getProductVariantImage(data.variantId);
    }
    async getVariantAttributes(data) {
        return this.catalogService.getVariantAttributes(data.variantId);
    }
};
exports.CatalogController = CatalogController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-product' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "createProduct", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-product' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "updateProduct", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-product' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "deleteProduct", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-category' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "createCategory", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-category' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "updateCategory", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-category' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "deleteCategory", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-subcategory' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "createSubcategory", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-subcategory' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "updateSubcategory", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-subcategory' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "deleteSubcategory", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-product' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "getProduct", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-products' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.ListProductsDto]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "listProducts", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-category' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "getCategory", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-categories' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "listCategories", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-subcategory' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "getSubcategory", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-subcategories' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "listSubcategories", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-product-variant' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "createProductVariant", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-product-variant' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "updateProductVariant", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-product-variant' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "deleteProductVariant", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-product-variants' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "listProductVariants", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-product-variant' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "getProductVariant", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-attribute' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "createAttribute", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-attribute-value' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "createAttributeValue", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-attributes' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "listAttributes", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-attribute-values' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "listAttributeValues", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'assign-attribute-to-variant' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "assignAttributeToVariant", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-product-with-variants' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "getProductWithVariants", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'search-products' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "searchProducts", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-product-image' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "getProductImage", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-product-variant-image' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "getProductVariantImage", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-variant-attributes' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "getVariantAttributes", null);
exports.CatalogController = CatalogController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [catalog_service_1.CatalogService])
], CatalogController);
//# sourceMappingURL=catalog.controller.js.map