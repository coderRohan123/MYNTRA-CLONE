import { Repository } from 'typeorm';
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
import { ClientProxy } from '@nestjs/microservices';
export declare class CatalogService {
    private readonly productRepository;
    private readonly categoryRepository;
    private readonly subcategoryRepository;
    private readonly productVariantRepository;
    private readonly attributeRepository;
    private readonly attributeValueRepository;
    private readonly productVariantAttributeRepository;
    private readonly imageClient;
    constructor(productRepository: Repository<Product>, categoryRepository: Repository<Category>, subcategoryRepository: Repository<Subcategory>, productVariantRepository: Repository<ProductVariant>, attributeRepository: Repository<Attribute>, attributeValueRepository: Repository<AttributeValue>, productVariantAttributeRepository: Repository<ProductVariantAttribute>, imageClient: ClientProxy);
    getHello(): string;
    createProduct(dto: CreateProductDto): Promise<{
        product: Product;
        defaultVariant: ProductVariant;
    }>;
    updateProduct(productId: string, dto: UpdateProductDto): Promise<Product>;
    deleteProduct(productId: string): Promise<Product>;
    createCategory(dto: CreateCategoryDto): Promise<Category>;
    updateCategory(categoryId: string, dto: UpdateCategoryDto): Promise<Category>;
    deleteCategory(categoryId: string): Promise<{
        message: string;
    }>;
    createSubcategory(dto: CreateSubcategoryDto): Promise<Subcategory>;
    updateSubcategory(subcategoryId: string, dto: UpdateSubcategoryDto): Promise<Subcategory>;
    deleteSubcategory(subcategoryId: string): Promise<{
        message: string;
    }>;
    getProduct(productId: string): Promise<Product>;
    listProducts(query: any): Promise<{
        items: {
            imageUrl: null;
            id: string;
            name: string;
            description?: string;
            basePrice: string;
            categoryId: string;
            subcategoryId?: string;
            isActive: boolean;
            slug?: string;
            metaTitle?: string;
            metaDescription?: string;
            viewCount: number;
            createdAt: Date;
            updatedAt: Date;
            deletedAt?: Date;
        }[];
        total: number;
        page: any;
        limit: any;
    }>;
    getCategory(categoryId: string): Promise<Category>;
    listCategories(): Promise<Category[]>;
    getSubcategory(subcategoryId: string): Promise<Subcategory>;
    listSubcategories(categoryId?: string): Promise<Subcategory[]>;
    createProductVariant(dto: CreateProductVariantDto): Promise<ProductVariant>;
    updateProductVariant(dto: UpdateProductVariantDto): Promise<ProductVariant>;
    deleteProductVariant(variantId: string): Promise<{
        message: string;
        variantId: string;
    }>;
    listProductVariants(productId: string): Promise<ProductVariant[]>;
    getProductVariant(variantId: string): Promise<ProductVariant>;
    createAttribute(dto: CreateAttributeDto): Promise<Attribute>;
    createAttributeValue(dto: CreateAttributeValueDto): Promise<AttributeValue>;
    listAttributes(): Promise<Attribute[]>;
    listAttributeValues(attributeId: string): Promise<AttributeValue[]>;
    assignAttributeToVariant(dto: AssignAttributeToVariantDto): Promise<ProductVariantAttribute | {
        message: string;
        id: string;
    }>;
    private generateSlug;
    getProductWithVariants(productId: string): Promise<{
        images: never[];
        variants: {
            images: never[];
            id: string;
            productId: string;
            sku?: string;
            price?: string;
            stockQuantity?: number;
            isActive: boolean;
            originalPrice?: string;
            isOnSale: boolean;
            soldCount: number;
            createdAt: Date;
            updatedAt: Date;
            deletedAt?: Date;
        }[];
        id: string;
        name: string;
        description?: string;
        basePrice: string;
        categoryId: string;
        subcategoryId?: string;
        isActive: boolean;
        slug?: string;
        metaTitle?: string;
        metaDescription?: string;
        viewCount: number;
        createdAt: Date;
        updatedAt: Date;
        deletedAt?: Date;
    }>;
    searchProducts(query: string): Promise<{
        imageUrl: null;
        id: string;
        name: string;
        description?: string;
        basePrice: string;
        categoryId: string;
        subcategoryId?: string;
        isActive: boolean;
        slug?: string;
        metaTitle?: string;
        metaDescription?: string;
        viewCount: number;
        createdAt: Date;
        updatedAt: Date;
        deletedAt?: Date;
    }[]>;
    getProductImage(productId: string): Promise<{
        imageUrl: any;
    }>;
    getProductVariantImage(variantId: string): Promise<{
        imageUrl: any;
    }>;
    getVariantAttributes(variantId: string): Promise<{}>;
}
