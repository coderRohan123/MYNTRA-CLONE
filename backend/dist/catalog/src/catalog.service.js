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
exports.CatalogService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const product_entity_1 = require("./entities/product.entity");
const category_entity_1 = require("./entities/category.entity");
const subcategory_entity_1 = require("./entities/subcategory.entity");
const product_variant_entity_1 = require("./entities/product-variant.entity");
const product_variant_attribute_entity_1 = require("./entities/product-variant-attribute.entity");
const attribute_entity_1 = require("./entities/attribute.entity");
const attribute_value_entity_1 = require("./entities/attribute-value.entity");
const microservices_1 = require("@nestjs/microservices");
const microservices_2 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
let CatalogService = class CatalogService {
    productRepository;
    categoryRepository;
    subcategoryRepository;
    productVariantRepository;
    attributeRepository;
    attributeValueRepository;
    productVariantAttributeRepository;
    imageClient;
    constructor(productRepository, categoryRepository, subcategoryRepository, productVariantRepository, attributeRepository, attributeValueRepository, productVariantAttributeRepository, imageClient) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.subcategoryRepository = subcategoryRepository;
        this.productVariantRepository = productVariantRepository;
        this.attributeRepository = attributeRepository;
        this.attributeValueRepository = attributeValueRepository;
        this.productVariantAttributeRepository = productVariantAttributeRepository;
        this.imageClient = imageClient;
    }
    getHello() {
        return 'Hello World!';
    }
    async createProduct(dto) {
        try {
            const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
            if (!category) {
                throw new microservices_1.RpcException('Category not found');
            }
            if (dto.subcategoryId) {
                const subcategory = await this.subcategoryRepository.findOne({
                    where: { id: dto.subcategoryId, categoryId: dto.categoryId }
                });
                if (!subcategory) {
                    throw new microservices_1.RpcException('Subcategory not found or does not belong to the specified category');
                }
            }
            if (!dto.slug) {
                dto.slug = this.generateSlug(dto.name);
            }
            const product = this.productRepository.create(dto);
            const savedProduct = await this.productRepository.save(product);
            const defaultVariant = this.productVariantRepository.create({
                productId: savedProduct.id,
                sku: 'DEFAULT',
                price: savedProduct.basePrice,
                stockQuantity: 100,
                isActive: true,
            });
            const savedVariant = await this.productVariantRepository.save(defaultVariant);
            return { product: savedProduct, defaultVariant: savedVariant };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to create product: ' + (err.message || 'Internal server error'));
        }
    }
    async updateProduct(productId, dto) {
        try {
            const product = await this.productRepository.findOne({ where: { id: productId } });
            if (!product)
                throw new microservices_1.RpcException('Product not found');
            if (dto.categoryId) {
                const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
                if (!category) {
                    throw new microservices_1.RpcException('Category not found');
                }
            }
            if (dto.subcategoryId) {
                const subcategory = await this.subcategoryRepository.findOne({
                    where: { id: dto.subcategoryId, categoryId: dto.categoryId || product.categoryId }
                });
                if (!subcategory) {
                    throw new microservices_1.RpcException('Subcategory not found or does not belong to the specified category');
                }
            }
            if (dto.name && !dto.slug) {
                dto.slug = this.generateSlug(dto.name);
            }
            Object.assign(product, dto);
            return this.productRepository.save(product);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to update product: ' + (err.message || 'Internal server error'));
        }
    }
    async deleteProduct(productId) {
        try {
            const product = await this.productRepository.findOne({ where: { id: productId } });
            if (!product)
                throw new microservices_1.RpcException('Product not found');
            product.deletedAt = new Date();
            product.isActive = false;
            return this.productRepository.save(product);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to delete product: ' + (err.message || 'Internal server error'));
        }
    }
    async createCategory(dto) {
        try {
            const category = this.categoryRepository.create(dto);
            return this.categoryRepository.save(category);
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to create category: ' + (err.message || 'Internal server error'));
        }
    }
    async updateCategory(categoryId, dto) {
        try {
            const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
            if (!category)
                throw new microservices_1.RpcException('Category not found');
            Object.assign(category, dto);
            return this.categoryRepository.save(category);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to update category: ' + (err.message || 'Internal server error'));
        }
    }
    async deleteCategory(categoryId) {
        try {
            const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
            if (!category)
                throw new microservices_1.RpcException('Category not found');
            const productCount = await this.productRepository.count({ where: { categoryId } });
            if (productCount > 0) {
                throw new microservices_1.RpcException('Cannot delete category with existing products');
            }
            await this.categoryRepository.remove(category);
            return { message: 'Category deleted' };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to delete category: ' + (err.message || 'Internal server error'));
        }
    }
    async createSubcategory(dto) {
        try {
            const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
            if (!category) {
                throw new microservices_1.RpcException('Parent category not found');
            }
            const subcategory = this.subcategoryRepository.create(dto);
            return this.subcategoryRepository.save(subcategory);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to create subcategory: ' + (err.message || 'Internal server error'));
        }
    }
    async updateSubcategory(subcategoryId, dto) {
        try {
            const subcategory = await this.subcategoryRepository.findOne({ where: { id: subcategoryId } });
            if (!subcategory)
                throw new microservices_1.RpcException('Subcategory not found');
            if (dto.categoryId) {
                const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
                if (!category) {
                    throw new microservices_1.RpcException('Parent category not found');
                }
            }
            Object.assign(subcategory, dto);
            return this.subcategoryRepository.save(subcategory);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to update subcategory: ' + (err.message || 'Internal server error'));
        }
    }
    async deleteSubcategory(subcategoryId) {
        try {
            const subcategory = await this.subcategoryRepository.findOne({ where: { id: subcategoryId } });
            if (!subcategory)
                throw new microservices_1.RpcException('Subcategory not found');
            const productCount = await this.productRepository.count({ where: { subcategoryId } });
            if (productCount > 0) {
                throw new microservices_1.RpcException('Cannot delete subcategory with existing products');
            }
            await this.subcategoryRepository.remove(subcategory);
            return { message: 'Subcategory deleted' };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to delete subcategory: ' + (err.message || 'Internal server error'));
        }
    }
    async getProduct(productId) {
        try {
            const product = await this.productRepository.createQueryBuilder('product')
                .where('product.id = :id', { id: productId })
                .andWhere('product.deletedAt IS NULL')
                .andWhere('product.isActive = :isActive', { isActive: true })
                .getOne();
            if (!product)
                throw new microservices_1.RpcException('Product not found');
            product.viewCount += 1;
            await this.productRepository.save(product);
            return product;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to get product: ' + (err.message || 'Internal server error'));
        }
    }
    async listProducts(query) {
        try {
            const page = query.page && query.page > 0 ? query.page : 1;
            const limit = query.limit && query.limit > 0 ? query.limit : 20;
            const skip = (page - 1) * limit;
            const qb = this.productRepository.createQueryBuilder('product')
                .where('product.deletedAt IS NULL')
                .andWhere('product.isActive = :isActive', { isActive: true });
            if (query.categoryId) {
                qb.andWhere('product.categoryId = :categoryId', { categoryId: Number(query.categoryId) });
            }
            if (query.subcategoryId) {
                qb.andWhere('product.subcategoryId = :subcategoryId', { subcategoryId: Number(query.subcategoryId) });
            }
            if (query.search) {
                qb.andWhere('(product.name LIKE :search OR product.description LIKE :search)', {
                    search: `%${query.search}%`
                });
            }
            if (query.minPrice) {
                qb.andWhere('product.basePrice >= :minPrice', { minPrice: query.minPrice });
            }
            if (query.maxPrice) {
                qb.andWhere('product.basePrice <= :maxPrice', { maxPrice: query.maxPrice });
            }
            if (query.inStock) {
                qb.innerJoin('product_variants', 'variant', 'variant.productId = product.id AND variant.deletedAt IS NULL AND variant.isActive = true')
                    .andWhere('variant.stockQuantity > 0');
            }
            if (query.onSale) {
                qb.innerJoin('product_variants', 'variant', 'variant.productId = product.id AND variant.deletedAt IS NULL AND variant.isActive = true')
                    .andWhere('variant.isOnSale = true');
            }
            if (query.colour) {
                qb.innerJoin('product_variant', 'variant', 'variant.productId = product.id AND variant.deletedAt IS NULL')
                    .innerJoin('product_variant_attributes', 'pva', 'pva.variantId = variant.id')
                    .innerJoin('attributes', 'attr', 'attr.id = pva.attributeId AND attr.name = :attrName', { attrName: 'colour' })
                    .innerJoin('attribute_values', 'attrval', 'attrval.id = pva.attributeValueId AND attrval.value = :colour', { colour: query.colour });
            }
            if (query.sortBy) {
                const order = query.sortOrder && query.sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
                if (query.sortBy === 'price' || query.sortBy === 'basePrice') {
                    qb.orderBy('product.basePrice', order);
                }
                else if (query.sortBy === 'name') {
                    qb.orderBy('product.name', order);
                }
                else if (query.sortBy === 'views' || query.sortBy === 'viewCount') {
                    qb.orderBy('product.viewCount', order);
                }
                else if (query.sortBy === 'created') {
                    qb.orderBy('product.createdAt', order);
                }
            }
            else {
                qb.orderBy('product.createdAt', 'DESC');
            }
            const [items, total] = await qb.skip(skip).take(limit).getManyAndCount();
            const productsWithImages = await Promise.all(items.map(async (product) => {
                let imageUrl = null;
                try {
                    const res = await (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'get-primary-image' }, { entityType: 'PRODUCT', entityId: product.id }));
                    imageUrl = res?.url || null;
                }
                catch (err) {
                    imageUrl = null;
                }
                return { ...product, imageUrl };
            }));
            return { items: productsWithImages, total, page, limit };
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to list products: ' + (err.message || 'Internal server error'));
        }
    }
    async getCategory(categoryId) {
        try {
            const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
            if (!category)
                throw new microservices_1.RpcException('Category not found');
            return category;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to get category: ' + (err.message || 'Internal server error'));
        }
    }
    async listCategories() {
        try {
            return this.categoryRepository.find();
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to list categories: ' + (err.message || 'Internal server error'));
        }
    }
    async getSubcategory(subcategoryId) {
        try {
            const subcategory = await this.subcategoryRepository.findOne({ where: { id: subcategoryId } });
            if (!subcategory)
                throw new microservices_1.RpcException('Subcategory not found');
            return subcategory;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to get subcategory: ' + (err.message || 'Internal server error'));
        }
    }
    async listSubcategories(categoryId) {
        try {
            if (categoryId) {
                return this.subcategoryRepository.find({ where: { categoryId } });
            }
            return this.subcategoryRepository.find();
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to list subcategories: ' + (err.message || 'Internal server error'));
        }
    }
    async createProductVariant(dto) {
        try {
            const product = await this.productRepository.findOne({
                where: { id: dto.productId, deletedAt: (0, typeorm_2.IsNull)(), isActive: true }
            });
            if (!product) {
                throw new microservices_1.RpcException('Product not found or inactive');
            }
            if (dto.sku) {
                const existingVariant = await this.productVariantRepository.findOne({
                    where: { sku: dto.sku, deletedAt: (0, typeorm_2.IsNull)() }
                });
                if (existingVariant) {
                    throw new microservices_1.RpcException('SKU already exists');
                }
            }
            const variant = this.productVariantRepository.create({
                productId: dto.productId,
                sku: dto.sku,
                price: dto.price,
                stockQuantity: dto.stockQuantity,
                isActive: true,
            });
            const saved = await this.productVariantRepository.save(variant);
            return saved;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to create product variant: ' + (err.message || 'Internal server error'));
        }
    }
    async updateProductVariant(dto) {
        try {
            const variant = await this.productVariantRepository.findOne({
                where: { id: dto.variantId, deletedAt: (0, typeorm_2.IsNull)() }
            });
            if (!variant)
                throw new microservices_1.RpcException('Variant not found');
            if (dto.sku && dto.sku !== variant.sku) {
                const existingVariant = await this.productVariantRepository.findOne({
                    where: { sku: dto.sku, deletedAt: (0, typeorm_2.IsNull)() }
                });
                if (existingVariant) {
                    throw new microservices_1.RpcException('SKU already exists');
                }
            }
            if (dto.sku !== undefined)
                variant.sku = dto.sku;
            if (dto.price !== undefined)
                variant.price = dto.price;
            if (dto.stockQuantity !== undefined)
                variant.stockQuantity = dto.stockQuantity;
            if (dto.isActive !== undefined)
                variant.isActive = dto.isActive;
            if (dto.isOnSale !== undefined)
                variant.isOnSale = dto.isOnSale;
            if (dto.originalPrice !== undefined)
                variant.originalPrice = dto.originalPrice;
            const saved = await this.productVariantRepository.save(variant);
            return saved;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to update product variant: ' + (err.message || 'Internal server error'));
        }
    }
    async deleteProductVariant(variantId) {
        try {
            const variant = await this.productVariantRepository.findOne({
                where: { id: variantId, deletedAt: (0, typeorm_2.IsNull)() }
            });
            if (!variant)
                throw new microservices_1.RpcException('Variant not found');
            variant.deletedAt = new Date();
            variant.isActive = false;
            await this.productVariantRepository.save(variant);
            return { message: 'Product variant deleted', variantId };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to delete product variant: ' + (err.message || 'Internal server error'));
        }
    }
    async listProductVariants(productId) {
        try {
            const variants = await this.productVariantRepository.find({
                where: { productId, deletedAt: (0, typeorm_2.IsNull)(), isActive: true }
            });
            return variants;
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to list product variants: ' + (err.message || 'Internal server error'));
        }
    }
    async getProductVariant(variantId) {
        try {
            const variant = await this.productVariantRepository.findOne({
                where: { id: variantId, deletedAt: (0, typeorm_2.IsNull)(), isActive: true }
            });
            if (!variant)
                throw new microservices_1.RpcException('Variant not found');
            return variant;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to get product variant: ' + (err.message || 'Internal server error'));
        }
    }
    async createAttribute(dto) {
        try {
            const existing = await this.attributeRepository.findOne({
                where: { name: dto.name }
            });
            if (existing) {
                throw new microservices_1.RpcException('Attribute with this name already exists');
            }
            const attribute = this.attributeRepository.create(dto);
            return this.attributeRepository.save(attribute);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to create attribute: ' + (err.message || 'Internal server error'));
        }
    }
    async createAttributeValue(dto) {
        try {
            const attribute = await this.attributeRepository.findOne({
                where: { id: dto.attributeId }
            });
            if (!attribute) {
                throw new microservices_1.RpcException('Attribute not found');
            }
            const existing = await this.attributeValueRepository.findOne({
                where: { attributeId: dto.attributeId, value: dto.value }
            });
            if (existing) {
                throw new microservices_1.RpcException('Attribute value already exists for this attribute');
            }
            const attributeValue = this.attributeValueRepository.create(dto);
            return this.attributeValueRepository.save(attributeValue);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to create attribute value: ' + (err.message || 'Internal server error'));
        }
    }
    async listAttributes() {
        try {
            return this.attributeRepository.find();
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to list attributes: ' + (err.message || 'Internal server error'));
        }
    }
    async listAttributeValues(attributeId) {
        try {
            const attribute = await this.attributeRepository.findOne({
                where: { id: attributeId }
            });
            if (!attribute) {
                throw new microservices_1.RpcException('Attribute not found');
            }
            return this.attributeValueRepository.find({ where: { attributeId } });
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to list attribute values: ' + (err.message || 'Internal server error'));
        }
    }
    async assignAttributeToVariant(dto) {
        try {
            const variant = await this.productVariantRepository.findOne({
                where: { id: dto.variantId, deletedAt: (0, typeorm_2.IsNull)() }
            });
            if (!variant) {
                throw new microservices_1.RpcException('Variant not found');
            }
            const attribute = await this.attributeRepository.findOne({
                where: { id: dto.attributeId }
            });
            if (!attribute) {
                throw new microservices_1.RpcException('Attribute not found');
            }
            const attributeValue = await this.attributeValueRepository.findOne({
                where: { id: dto.attributeValueId, attributeId: dto.attributeId }
            });
            if (!attributeValue) {
                throw new microservices_1.RpcException('Attribute value not found or does not belong to the specified attribute');
            }
            const exists = await this.productVariantAttributeRepository.findOne({
                where: {
                    variantId: dto.variantId,
                    attributeId: dto.attributeId,
                    attributeValueId: dto.attributeValueId,
                },
            });
            if (exists) {
                return { message: 'Attribute already assigned to variant', id: exists.id };
            }
            const link = this.productVariantAttributeRepository.create({
                variantId: dto.variantId,
                attributeId: dto.attributeId,
                attributeValueId: dto.attributeValueId,
            });
            const saved = await this.productVariantAttributeRepository.save(link);
            return saved;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to assign attribute to variant: ' + (err.message || 'Internal server error'));
        }
    }
    generateSlug(name) {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
            + '-' + Date.now();
    }
    async getProductWithVariants(productId) {
        try {
            const product = await this.productRepository.findOne({
                where: { id: productId, deletedAt: (0, typeorm_2.IsNull)(), isActive: true }
            });
            if (!product)
                throw new microservices_1.RpcException('Product not found');
            const variants = await this.productVariantRepository.find({
                where: { productId, deletedAt: (0, typeorm_2.IsNull)(), isActive: true }
            });
            let productImages = [];
            try {
                productImages = await Promise.race([
                    (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'get-product-images' }, {
                        productId: productId
                    })),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Image service timeout')), 3000))
                ]);
            }
            catch (err) {
                productImages = [];
            }
            const variantsWithImages = variants.map(variant => ({
                ...variant,
                images: productImages
            }));
            return {
                ...product,
                images: productImages,
                variants: variantsWithImages
            };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to get product with variants: ' + (err.message || 'Internal server error'));
        }
    }
    async searchProducts(query) {
        try {
            const products = await this.productRepository
                .createQueryBuilder('product')
                .where('product.deletedAt IS NULL')
                .andWhere('product.isActive = :isActive', { isActive: true })
                .andWhere('(product.name LIKE :query OR product.description LIKE :query)', {
                query: `%${query}%`
            })
                .orderBy('product.viewCount', 'DESC')
                .limit(10)
                .getMany();
            const productsWithImages = await Promise.all(products.map(async (product) => {
                let imageUrl = null;
                try {
                    const res = await (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'get-primary-image' }, { entityType: 'PRODUCT', entityId: product.id }));
                    imageUrl = res?.url || null;
                }
                catch (err) {
                    imageUrl = null;
                }
                return { ...product, imageUrl };
            }));
            return productsWithImages;
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to search products: ' + (err.message || 'Internal server error'));
        }
    }
    async getProductImage(productId) {
        try {
            const product = await this.productRepository.findOne({ where: { id: productId } });
            if (!product)
                throw new microservices_1.RpcException('Product not found');
            const primaryImage = await (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'get-primary-image' }, {
                entityType: 'PRODUCT',
                entityId: productId
            }));
            return { imageUrl: primaryImage?.url || null };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to get product image: ' + (err.message || 'Internal server error'));
        }
    }
    async getProductVariantImage(variantId) {
        try {
            const variant = await this.productVariantRepository.findOne({ where: { id: variantId } });
            if (!variant)
                throw new microservices_1.RpcException('Variant not found');
            const primaryImage = await (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'get-primary-image' }, {
                entityType: 'PRODUCT',
                entityId: variant.productId
            }));
            return { imageUrl: primaryImage?.url || null };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to get product variant image: ' + (err.message || 'Internal server error'));
        }
    }
    async getVariantAttributes(variantId) {
        try {
            const variant = await this.productVariantRepository.findOne({
                where: { id: variantId, deletedAt: (0, typeorm_2.IsNull)() }
            });
            if (!variant) {
                throw new microservices_1.RpcException('Variant not found');
            }
            const attributeAssignments = await this.productVariantAttributeRepository.find({
                where: { variantId }
            });
            const attributes = {};
            for (const assignment of attributeAssignments) {
                const attribute = await this.attributeRepository.findOne({
                    where: { id: assignment.attributeId }
                });
                const attributeValue = await this.attributeValueRepository.findOne({
                    where: { id: assignment.attributeValueId }
                });
                if (attribute && attributeValue) {
                    attributes[attribute.name] = attributeValue.value;
                }
            }
            return attributes;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to get variant attributes: ' + (err.message || 'Internal server error'));
        }
    }
};
exports.CatalogService = CatalogService;
exports.CatalogService = CatalogService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(1, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(2, (0, typeorm_1.InjectRepository)(subcategory_entity_1.Subcategory)),
    __param(3, (0, typeorm_1.InjectRepository)(product_variant_entity_1.ProductVariant)),
    __param(4, (0, typeorm_1.InjectRepository)(attribute_entity_1.Attribute)),
    __param(5, (0, typeorm_1.InjectRepository)(attribute_value_entity_1.AttributeValue)),
    __param(6, (0, typeorm_1.InjectRepository)(product_variant_attribute_entity_1.ProductVariantAttribute)),
    __param(7, (0, common_1.Inject)('IMAGE_SERVICE')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        microservices_2.ClientProxy])
], CatalogService);
//# sourceMappingURL=catalog.service.js.map