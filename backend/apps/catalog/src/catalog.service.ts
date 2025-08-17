import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { CreateProductDto, UpdateProductDto, CreateCategoryDto, UpdateCategoryDto, CreateSubcategoryDto, UpdateSubcategoryDto } from './dto';
import { Product } from './entities/product.entity';
import { Category } from './entities/category.entity';
import { Subcategory } from './entities/subcategory.entity';
import { CreateProductVariantDto } from './dto/create-product-variant.dto';
import { UpdateProductVariantDto } from './dto/update-product-variant.dto';
import { CreateAttributeDto } from './dto/create-attribute.dto';
import { CreateAttributeValueDto } from './dto/create-attribute-value.dto';
import { AssignAttributeToVariantDto } from './dto/assign-attribute-to-variant.dto';
import { ProductVariant } from './entities/product-variant.entity';
import { ProductVariantAttribute } from './entities/product-variant-attribute.entity';
import { Attribute } from './entities/attribute.entity';
import { AttributeValue } from './entities/attribute-value.entity';
import { RpcException } from '@nestjs/microservices';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Subcategory)
    private readonly subcategoryRepository: Repository<Subcategory>,
    @InjectRepository(ProductVariant)
    private readonly productVariantRepository: Repository<ProductVariant>,
    @InjectRepository(Attribute)
    private readonly attributeRepository: Repository<Attribute>,
    @InjectRepository(AttributeValue)
    private readonly attributeValueRepository: Repository<AttributeValue>,
    @InjectRepository(ProductVariantAttribute)
    private readonly productVariantAttributeRepository: Repository<ProductVariantAttribute>,
    @Inject('IMAGE_SERVICE') private readonly imageClient: ClientProxy,
  ) {}

  getHello(): string {
    return 'Hello World!';
  }

  async createProduct(dto: CreateProductDto) {
    try {
      // Validate category exists
      const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
      if (!category) {
        throw new RpcException('Category not found');
      }

      // Validate subcategory if provided
      if (dto.subcategoryId) {
        const subcategory = await this.subcategoryRepository.findOne({ 
          where: { id: dto.subcategoryId, categoryId: dto.categoryId } 
        });
        if (!subcategory) {
          throw new RpcException('Subcategory not found or does not belong to the specified category');
        }
      }

      // Generate slug if not provided
      if (!dto.slug) {
        dto.slug = this.generateSlug(dto.name);
      }

      const product = this.productRepository.create(dto);
      const savedProduct = await this.productRepository.save(product);

      // Create a default variant for the product
      const defaultVariant = this.productVariantRepository.create({
        productId: savedProduct.id,
        sku: 'DEFAULT',
        price: savedProduct.basePrice,
        stockQuantity: 100, // default stock
        isActive: true,
      });
      const savedVariant = await this.productVariantRepository.save(defaultVariant);

      return { product: savedProduct, defaultVariant: savedVariant };
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to create product: ' + (err.message || 'Internal server error'));
    }
  }

  async updateProduct(productId: string, dto: UpdateProductDto) {
    try {
      const product = await this.productRepository.findOne({ where: { id: productId } });
      if (!product) throw new RpcException('Product not found');

      // Validate category if being updated
      if (dto.categoryId) {
        const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
        if (!category) {
          throw new RpcException('Category not found');
        }
      }

      // Validate subcategory if being updated
      if (dto.subcategoryId) {
        const subcategory = await this.subcategoryRepository.findOne({ 
          where: { id: dto.subcategoryId, categoryId: dto.categoryId || product.categoryId } 
        });
        if (!subcategory) {
          throw new RpcException('Subcategory not found or does not belong to the specified category');
        }
      }

      // Generate slug if name is being updated and slug is not provided
      if (dto.name && !dto.slug) {
        dto.slug = this.generateSlug(dto.name);
      }

      Object.assign(product, dto);
      return this.productRepository.save(product);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to update product: ' + (err.message || 'Internal server error'));
    }
  }

  async deleteProduct(productId: string) {
    try {
      const product = await this.productRepository.findOne({ where: { id: productId } });
      if (!product) throw new RpcException('Product not found');
      
      product.deletedAt = new Date();
      product.isActive = false;
      return this.productRepository.save(product);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to delete product: ' + (err.message || 'Internal server error'));
    }
  }

  async createCategory(dto: CreateCategoryDto) {
    try {
      const category = this.categoryRepository.create(dto);
      return this.categoryRepository.save(category);
    } catch (err) {
      throw new RpcException('Failed to create category: ' + (err.message || 'Internal server error'));
    }
  }

  async updateCategory(categoryId: string, dto: UpdateCategoryDto) {
    try {
      const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
      if (!category) throw new RpcException('Category not found');
      
      Object.assign(category, dto);
      return this.categoryRepository.save(category);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to update category: ' + (err.message || 'Internal server error'));
    }
  }

  async deleteCategory(categoryId: string) {
    try {
      const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
      if (!category) throw new RpcException('Category not found');

      // Check if category has products
      const productCount = await this.productRepository.count({ where: { categoryId } });
      if (productCount > 0) {
        throw new RpcException('Cannot delete category with existing products');
      }

      await this.categoryRepository.remove(category);
      return { message: 'Category deleted' };
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to delete category: ' + (err.message || 'Internal server error'));
    }
  }

  async createSubcategory(dto: CreateSubcategoryDto) {
    try {
      // Validate parent category exists
      const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
      if (!category) {
        throw new RpcException('Parent category not found');
      }

      const subcategory = this.subcategoryRepository.create(dto);
      return this.subcategoryRepository.save(subcategory);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to create subcategory: ' + (err.message || 'Internal server error'));
    }
  }

  async updateSubcategory(subcategoryId: string, dto: UpdateSubcategoryDto) {
    try {
      const subcategory = await this.subcategoryRepository.findOne({ where: { id: subcategoryId } });
      if (!subcategory) throw new RpcException('Subcategory not found');

      // Validate parent category if being updated
      if (dto.categoryId) {
        const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
        if (!category) {
          throw new RpcException('Parent category not found');
        }
      }

      Object.assign(subcategory, dto);
      return this.subcategoryRepository.save(subcategory);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to update subcategory: ' + (err.message || 'Internal server error'));
    }
  }

  async deleteSubcategory(subcategoryId: string) {
    try {
      const subcategory = await this.subcategoryRepository.findOne({ where: { id: subcategoryId } });
      if (!subcategory) throw new RpcException('Subcategory not found');

      // Check if subcategory has products
      const productCount = await this.productRepository.count({ where: { subcategoryId } });
      if (productCount > 0) {
        throw new RpcException('Cannot delete subcategory with existing products');
      }

      await this.subcategoryRepository.remove(subcategory);
      return { message: 'Subcategory deleted' };
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to delete subcategory: ' + (err.message || 'Internal server error'));
    }
  }

  async getProduct(productId: string) {
    try {
      const product = await this.productRepository.createQueryBuilder('product')
        .where('product.id = :id', { id: productId })
        .andWhere('product.deletedAt IS NULL')
        .andWhere('product.isActive = :isActive', { isActive: true })
        .getOne();
      
      if (!product) throw new RpcException('Product not found');

      // Increment view count
      product.viewCount += 1;
      await this.productRepository.save(product);

      return product;
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to get product: ' + (err.message || 'Internal server error'));
    }
  }

  async listProducts(query: any) {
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
        } else if (query.sortBy === 'name') {
          qb.orderBy('product.name', order);
        } else if (query.sortBy === 'views' || query.sortBy === 'viewCount') {
          qb.orderBy('product.viewCount', order);
        } else if (query.sortBy === 'created') {
          qb.orderBy('product.createdAt', order);
        }
      } else {
        qb.orderBy('product.createdAt', 'DESC');
      }

      const [items, total] = await qb.skip(skip).take(limit).getManyAndCount();

      // Fetch primary image for each product (like searchProducts)
      const productsWithImages = await Promise.all(items.map(async (product) => {
        let imageUrl = null;
        try {
          const res = await firstValueFrom(
            this.imageClient.send({ cmd: 'get-primary-image' }, { entityType: 'PRODUCT', entityId: product.id })
          );
          imageUrl = res?.url || null;
        } catch (err) {
          imageUrl = null;
        }
        return { ...product, imageUrl };
      }));

      return { items: productsWithImages, total, page, limit };
    } catch (err) {
      throw new RpcException('Failed to list products: ' + (err.message || 'Internal server error'));
    }
  }

  async getCategory(categoryId: string) {
    try {
      const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
      if (!category) throw new RpcException('Category not found');
      return category;
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to get category: ' + (err.message || 'Internal server error'));
    }
  }

  async listCategories() {
    try {
      return this.categoryRepository.find();
    } catch (err) {
      throw new RpcException('Failed to list categories: ' + (err.message || 'Internal server error'));
    }
  }

  async getSubcategory(subcategoryId: string) {
    try {
      const subcategory = await this.subcategoryRepository.findOne({ where: { id: subcategoryId } });
      if (!subcategory) throw new RpcException('Subcategory not found');
      return subcategory;
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to get subcategory: ' + (err.message || 'Internal server error'));
    }
  }

  async listSubcategories(categoryId?: string) {
    try {
      if (categoryId) {
        return this.subcategoryRepository.find({ where: { categoryId } });
      }
      return this.subcategoryRepository.find();
    } catch (err) {
      throw new RpcException('Failed to list subcategories: ' + (err.message || 'Internal server error'));
    }
  }

  async createProductVariant(dto: CreateProductVariantDto) {
    try {
      // Validate product exists
      const product = await this.productRepository.findOne({ 
        where: { id: dto.productId, deletedAt: IsNull(), isActive: true } 
      });
      if (!product) {
        throw new RpcException('Product not found or inactive');
      }

      // Validate SKU uniqueness
      if (dto.sku) {
        const existingVariant = await this.productVariantRepository.findOne({ 
          where: { sku: dto.sku, deletedAt: IsNull() } 
        });
        if (existingVariant) {
          throw new RpcException('SKU already exists');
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
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to create product variant: ' + (err.message || 'Internal server error'));
    }
  }

  async updateProductVariant(dto: UpdateProductVariantDto) {
    try {
      const variant = await this.productVariantRepository.findOne({ 
        where: { id: dto.variantId, deletedAt: IsNull() } 
      });
      if (!variant) throw new RpcException('Variant not found');

      // Validate SKU uniqueness if being updated
      if (dto.sku && dto.sku !== variant.sku) {
        const existingVariant = await this.productVariantRepository.findOne({ 
          where: { sku: dto.sku, deletedAt: IsNull() } 
        });
        if (existingVariant) {
          throw new RpcException('SKU already exists');
        }
      }

      if (dto.sku !== undefined) variant.sku = dto.sku;
      if (dto.price !== undefined) variant.price = dto.price;
      if (dto.stockQuantity !== undefined) variant.stockQuantity = dto.stockQuantity;
      if (dto.isActive !== undefined) variant.isActive = dto.isActive;
      if (dto.isOnSale !== undefined) variant.isOnSale = dto.isOnSale;
      if (dto.originalPrice !== undefined) variant.originalPrice = dto.originalPrice;
      
      const saved = await this.productVariantRepository.save(variant);
      return saved;
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to update product variant: ' + (err.message || 'Internal server error'));
    }
  }

  async deleteProductVariant(variantId: string) {
    try {
      const variant = await this.productVariantRepository.findOne({ 
        where: { id: variantId, deletedAt: IsNull() } 
      });
      if (!variant) throw new RpcException('Variant not found');
      
      variant.deletedAt = new Date();
      variant.isActive = false;
      await this.productVariantRepository.save(variant);
      return { message: 'Product variant deleted', variantId };
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to delete product variant: ' + (err.message || 'Internal server error'));
    }
  }

  async listProductVariants(productId: string) {
    try {
      const variants = await this.productVariantRepository.find({ 
        where: { productId, deletedAt: IsNull(), isActive: true } 
      });
      return variants;
    } catch (err) {
      throw new RpcException('Failed to list product variants: ' + (err.message || 'Internal server error'));
    }
  }

  async getProductVariant(variantId: string) {
    try {
      const variant = await this.productVariantRepository.findOne({ 
        where: { id: variantId, deletedAt: IsNull(), isActive: true } 
      });
      if (!variant) throw new RpcException('Variant not found');
      return variant;
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to get product variant: ' + (err.message || 'Internal server error'));
    }
  }

  async createAttribute(dto: CreateAttributeDto) {
    try {
      // Check if attribute with same name already exists
      const existing = await this.attributeRepository.findOne({ 
        where: { name: dto.name } 
      });
      if (existing) {
        throw new RpcException('Attribute with this name already exists');
      }

      const attribute = this.attributeRepository.create(dto);
      return this.attributeRepository.save(attribute);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to create attribute: ' + (err.message || 'Internal server error'));
    }
  }

  async createAttributeValue(dto: CreateAttributeValueDto) {
    try {
      // Validate attribute exists
      const attribute = await this.attributeRepository.findOne({ 
        where: { id: dto.attributeId } 
      });
      if (!attribute) {
        throw new RpcException('Attribute not found');
      }

      // Check if value already exists for this attribute
      const existing = await this.attributeValueRepository.findOne({ 
        where: { attributeId: dto.attributeId, value: dto.value } 
      });
      if (existing) {
        throw new RpcException('Attribute value already exists for this attribute');
      }

      const attributeValue = this.attributeValueRepository.create(dto);
      return this.attributeValueRepository.save(attributeValue);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to create attribute value: ' + (err.message || 'Internal server error'));
    }
  }

  async listAttributes() {
    try {
      return this.attributeRepository.find();
    } catch (err) {
      throw new RpcException('Failed to list attributes: ' + (err.message || 'Internal server error'));
    }
  }

  async listAttributeValues(attributeId: string) {
    try {
      // Validate attribute exists
      const attribute = await this.attributeRepository.findOne({ 
        where: { id: attributeId } 
      });
      if (!attribute) {
        throw new RpcException('Attribute not found');
      }

      return this.attributeValueRepository.find({ where: { attributeId } });
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to list attribute values: ' + (err.message || 'Internal server error'));
    }
  }

  async assignAttributeToVariant(dto: AssignAttributeToVariantDto) {
    try {
      // Validate variant exists
      const variant = await this.productVariantRepository.findOne({ 
        where: { id: dto.variantId, deletedAt: IsNull() } 
      });
      if (!variant) {
        throw new RpcException('Variant not found');
      }

      // Validate attribute exists
      const attribute = await this.attributeRepository.findOne({ 
        where: { id: dto.attributeId } 
      });
      if (!attribute) {
        throw new RpcException('Attribute not found');
      }

      // Validate attribute value exists and belongs to the attribute
      const attributeValue = await this.attributeValueRepository.findOne({ 
        where: { id: dto.attributeValueId, attributeId: dto.attributeId } 
      });
      if (!attributeValue) {
        throw new RpcException('Attribute value not found or does not belong to the specified attribute');
      }

      // Prevent duplicate assignment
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
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to assign attribute to variant: ' + (err.message || 'Internal server error'));
    }
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Date.now();
  }

  async getProductWithVariants(productId: string) {
    try {
      const product = await this.productRepository.findOne({ 
        where: { id: productId, deletedAt: IsNull(), isActive: true } 
      });
      if (!product) throw new RpcException('Product not found');

      const variants = await this.productVariantRepository.find({ 
        where: { productId, deletedAt: IsNull(), isActive: true } 
      });

      // Get product images with timeout
      let productImages = [];
      try {
        productImages = await Promise.race([
          firstValueFrom(
            this.imageClient.send({ cmd: 'get-product-images' }, { 
              productId: productId 
            })
          ),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Image service timeout')), 3000))
        ]);
      } catch (err) {
        productImages = [];
      }

      // Since images are uploaded for products, not variants, 
      // variants should use the product images
      const variantsWithImages = variants.map(variant => ({
        ...variant,
        images: productImages  // Use the same product images for all variants
      }));

      return { 
        ...product, 
        images: productImages,
        variants: variantsWithImages 
      };
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to get product with variants: ' + (err.message || 'Internal server error'));
    }
  }

  async searchProducts(query: string) {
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

      // Fetch primary image for each product
      const productsWithImages = await Promise.all(products.map(async (product) => {
        let imageUrl = null;
        try {
          const res = await firstValueFrom(
            this.imageClient.send({ cmd: 'get-primary-image' }, { entityType: 'PRODUCT', entityId: product.id })
          );
          imageUrl = res?.url || null;
        } catch (err) {
          imageUrl = null;
        }
        return { ...product, imageUrl };
      }));

      return productsWithImages;
    } catch (err) {
      throw new RpcException('Failed to search products: ' + (err.message || 'Internal server error'));
    }
  }

  async getProductImage(productId: string) {
    try {
      const product = await this.productRepository.findOne({ where: { id: productId } });
      if (!product) throw new RpcException('Product not found');

      const primaryImage = await firstValueFrom(
        this.imageClient.send({ cmd: 'get-primary-image' }, { 
          entityType: 'PRODUCT', 
          entityId: productId 
        })
      );
      return { imageUrl: primaryImage?.url || null };
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to get product image: ' + (err.message || 'Internal server error'));
    }
  }

  async getProductVariantImage(variantId: string) {
    try {
      const variant = await this.productVariantRepository.findOne({ where: { id: variantId } });
      if (!variant) throw new RpcException('Variant not found');

      // Since images are associated with products, not variants,
      // get the product's primary image instead
      const primaryImage = await firstValueFrom(
        this.imageClient.send({ cmd: 'get-primary-image' }, { 
          entityType: 'PRODUCT', 
          entityId: variant.productId 
        })
      );
      return { imageUrl: primaryImage?.url || null };
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to get product variant image: ' + (err.message || 'Internal server error'));
    }
  }

  async getVariantAttributes(variantId: string) {
    try {
      // Validate variant exists
      const variant = await this.productVariantRepository.findOne({ 
        where: { id: variantId, deletedAt: IsNull() } 
      });
      if (!variant) {
        throw new RpcException('Variant not found');
      }

      // Get all attribute assignments for this variant
      const attributeAssignments = await this.productVariantAttributeRepository.find({
        where: { variantId }
      });

      // Get attribute and attribute value details for each assignment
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
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to get variant attributes: ' + (err.message || 'Internal server error'));
    }
  }
}
