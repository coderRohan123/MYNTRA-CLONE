import { Controller, ForbiddenException } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CatalogService } from './catalog.service';
import { CreateProductDto, UpdateProductDto, CreateCategoryDto, UpdateCategoryDto, CreateSubcategoryDto, UpdateSubcategoryDto, ListProductsDto } from './dto';
import { CreateProductVariantDto } from './dto/create-product-variant.dto';
import { UpdateProductVariantDto } from './dto/update-product-variant.dto';
import { CreateAttributeDto } from './dto/create-attribute.dto';
import { CreateAttributeValueDto } from './dto/create-attribute-value.dto';
import { AssignAttributeToVariantDto } from './dto/assign-attribute-to-variant.dto';

function isAdmin(user: any): boolean {
  return user?.roles?.includes('admin');
}

@Controller()
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @MessagePattern({ cmd: 'create-product' })
  async createProduct(@Payload() data: { user: any; dto: CreateProductDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can create products');
    return this.catalogService.createProduct(data.dto);
  }

  @MessagePattern({ cmd: 'update-product' })
  async updateProduct(@Payload() data: { user: any; productId: string; dto: UpdateProductDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can update products');
    return this.catalogService.updateProduct(data.productId, data.dto);
  }

  @MessagePattern({ cmd: 'delete-product' })
  async deleteProduct(@Payload() data: { user: any; productId: string }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can delete products');
    return this.catalogService.deleteProduct(data.productId);
  }

  @MessagePattern({ cmd: 'create-category' })
  async createCategory(@Payload() data: { user: any; dto: CreateCategoryDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can create categories');
    return this.catalogService.createCategory(data.dto);
  }

  @MessagePattern({ cmd: 'update-category' })
  async updateCategory(@Payload() data: { user: any; categoryId: string; dto: UpdateCategoryDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can update categories');
    return this.catalogService.updateCategory(data.categoryId, data.dto);
  }

  @MessagePattern({ cmd: 'delete-category' })
  async deleteCategory(@Payload() data: { user: any; categoryId: string }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can delete categories');
    return this.catalogService.deleteCategory(data.categoryId);
  }

  @MessagePattern({ cmd: 'create-subcategory' })
  async createSubcategory(@Payload() data: { user: any; dto: CreateSubcategoryDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can create subcategories');
    return this.catalogService.createSubcategory(data.dto);
  }

  @MessagePattern({ cmd: 'update-subcategory' })
  async updateSubcategory(@Payload() data: { user: any; subcategoryId: string; dto: UpdateSubcategoryDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can update subcategories');
    return this.catalogService.updateSubcategory(data.subcategoryId, data.dto);
  }

  @MessagePattern({ cmd: 'delete-subcategory' })
  async deleteSubcategory(@Payload() data: { user: any; subcategoryId: string }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can delete subcategories');
    return this.catalogService.deleteSubcategory(data.subcategoryId);
  }

  @MessagePattern({ cmd: 'get-product' })
  async getProduct(@Payload() data: { productId: string }) {
    return this.catalogService.getProduct(data.productId);
  }

  @MessagePattern({ cmd: 'list-products' })
  async listProducts(@Payload() data: ListProductsDto) {
    return this.catalogService.listProducts(data);
  }

  @MessagePattern({ cmd: 'get-category' })
  async getCategory(@Payload() data: { categoryId: string }) {
    return this.catalogService.getCategory(data.categoryId);
  }

  @MessagePattern({ cmd: 'list-categories' })
  async listCategories() {
    return this.catalogService.listCategories();
  }

  @MessagePattern({ cmd: 'get-subcategory' })
  async getSubcategory(@Payload() data: { subcategoryId: string }) {
    return this.catalogService.getSubcategory(data.subcategoryId);
  }

  @MessagePattern({ cmd: 'list-subcategories' })
  async listSubcategories(@Payload() data: { categoryId?: string }) {
    return this.catalogService.listSubcategories(data.categoryId);
  }

  @MessagePattern({ cmd: 'create-product-variant' })
  async createProductVariant(@Payload() data: { user: any; dto: CreateProductVariantDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can create product variants');
    return this.catalogService.createProductVariant(data.dto);
  }

  @MessagePattern({ cmd: 'update-product-variant' })
  async updateProductVariant(@Payload() data: { user: any; dto: UpdateProductVariantDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can update product variants');
    return this.catalogService.updateProductVariant(data.dto);
  }

  @MessagePattern({ cmd: 'delete-product-variant' })
  async deleteProductVariant(@Payload() data: { user: any; variantId: string }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can delete product variants');
    return this.catalogService.deleteProductVariant(data.variantId);
  }

  @MessagePattern({ cmd: 'list-product-variants' })
  async listProductVariants(@Payload() data: { productId: string }) {
    return this.catalogService.listProductVariants(data.productId);
  }

  @MessagePattern({ cmd: 'get-product-variant' })
  async getProductVariant(@Payload() data: { variantId: string }) {
    return this.catalogService.getProductVariant(data.variantId);
  }

  @MessagePattern({ cmd: 'create-attribute' })
  async createAttribute(@Payload() data: { user: any; dto: CreateAttributeDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can create attributes');
    return this.catalogService.createAttribute(data.dto);
  }

  @MessagePattern({ cmd: 'create-attribute-value' })
  async createAttributeValue(@Payload() data: { user: any; dto: CreateAttributeValueDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can create attribute values');
    return this.catalogService.createAttributeValue(data.dto);
  }

  @MessagePattern({ cmd: 'list-attributes' })
  async listAttributes() {
    return this.catalogService.listAttributes();
  }

  @MessagePattern({ cmd: 'list-attribute-values' })
  async listAttributeValues(@Payload() data: { attributeId: string }) {
    return this.catalogService.listAttributeValues(data.attributeId);
  }

  @MessagePattern({ cmd: 'assign-attribute-to-variant' })
  async assignAttributeToVariant(@Payload() data: { user: any; dto: AssignAttributeToVariantDto }) {
    if (!isAdmin(data.user)) throw new ForbiddenException('Only admin can assign attributes to variants');
    return this.catalogService.assignAttributeToVariant(data.dto);
  }

  @MessagePattern({ cmd: 'get-product-with-variants' })
  async getProductWithVariants(@Payload() data: { productId: string }) {
    return this.catalogService.getProductWithVariants(data.productId);
  }

  @MessagePattern({ cmd: 'search-products' })
  async searchProducts(@Payload() data: { query: string }) {
    const productsWithImages = await this.catalogService.searchProducts(data.query);
    return { items: productsWithImages };
  }

  @MessagePattern({ cmd: 'get-product-image' })
  async getProductImage(@Payload() data: { productId: string }) {
    return this.catalogService.getProductImage(data.productId);
  }

  @MessagePattern({ cmd: 'get-product-variant-image' })
  async getProductVariantImage(@Payload() data: { variantId: string }) {
    return this.catalogService.getProductVariantImage(data.variantId);
  }

  @MessagePattern({ cmd: 'get-variant-attributes' })
  async getVariantAttributes(@Payload() data: { variantId: string }) {
    return this.catalogService.getVariantAttributes(data.variantId);
  }
}
