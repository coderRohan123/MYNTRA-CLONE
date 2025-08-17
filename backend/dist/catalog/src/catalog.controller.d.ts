import { CatalogService } from './catalog.service';
import { CreateProductDto, UpdateProductDto, CreateCategoryDto, UpdateCategoryDto, CreateSubcategoryDto, UpdateSubcategoryDto, ListProductsDto } from './dto';
import { CreateProductVariantDto } from './dto/create-product-variant.dto';
import { UpdateProductVariantDto } from './dto/update-product-variant.dto';
import { CreateAttributeDto } from './dto/create-attribute.dto';
import { CreateAttributeValueDto } from './dto/create-attribute-value.dto';
import { AssignAttributeToVariantDto } from './dto/assign-attribute-to-variant.dto';
export declare class CatalogController {
    private readonly catalogService;
    constructor(catalogService: CatalogService);
    createProduct(data: {
        user: any;
        dto: CreateProductDto;
    }): Promise<{
        product: import("./entities/product.entity").Product;
        defaultVariant: import("./entities/product-variant.entity").ProductVariant;
    }>;
    updateProduct(data: {
        user: any;
        productId: string;
        dto: UpdateProductDto;
    }): Promise<import("./entities/product.entity").Product>;
    deleteProduct(data: {
        user: any;
        productId: string;
    }): Promise<import("./entities/product.entity").Product>;
    createCategory(data: {
        user: any;
        dto: CreateCategoryDto;
    }): Promise<import("./entities/category.entity").Category>;
    updateCategory(data: {
        user: any;
        categoryId: string;
        dto: UpdateCategoryDto;
    }): Promise<import("./entities/category.entity").Category>;
    deleteCategory(data: {
        user: any;
        categoryId: string;
    }): Promise<{
        message: string;
    }>;
    createSubcategory(data: {
        user: any;
        dto: CreateSubcategoryDto;
    }): Promise<import("./entities/subcategory.entity").Subcategory>;
    updateSubcategory(data: {
        user: any;
        subcategoryId: string;
        dto: UpdateSubcategoryDto;
    }): Promise<import("./entities/subcategory.entity").Subcategory>;
    deleteSubcategory(data: {
        user: any;
        subcategoryId: string;
    }): Promise<{
        message: string;
    }>;
    getProduct(data: {
        productId: string;
    }): Promise<import("./entities/product.entity").Product>;
    listProducts(data: ListProductsDto): Promise<{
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
    getCategory(data: {
        categoryId: string;
    }): Promise<import("./entities/category.entity").Category>;
    listCategories(): Promise<import("./entities/category.entity").Category[]>;
    getSubcategory(data: {
        subcategoryId: string;
    }): Promise<import("./entities/subcategory.entity").Subcategory>;
    listSubcategories(data: {
        categoryId?: string;
    }): Promise<import("./entities/subcategory.entity").Subcategory[]>;
    createProductVariant(data: {
        user: any;
        dto: CreateProductVariantDto;
    }): Promise<import("./entities/product-variant.entity").ProductVariant>;
    updateProductVariant(data: {
        user: any;
        dto: UpdateProductVariantDto;
    }): Promise<import("./entities/product-variant.entity").ProductVariant>;
    deleteProductVariant(data: {
        user: any;
        variantId: string;
    }): Promise<{
        message: string;
        variantId: string;
    }>;
    listProductVariants(data: {
        productId: string;
    }): Promise<import("./entities/product-variant.entity").ProductVariant[]>;
    getProductVariant(data: {
        variantId: string;
    }): Promise<import("./entities/product-variant.entity").ProductVariant>;
    createAttribute(data: {
        user: any;
        dto: CreateAttributeDto;
    }): Promise<import("./entities/attribute.entity").Attribute>;
    createAttributeValue(data: {
        user: any;
        dto: CreateAttributeValueDto;
    }): Promise<import("./entities/attribute-value.entity").AttributeValue>;
    listAttributes(): Promise<import("./entities/attribute.entity").Attribute[]>;
    listAttributeValues(data: {
        attributeId: string;
    }): Promise<import("./entities/attribute-value.entity").AttributeValue[]>;
    assignAttributeToVariant(data: {
        user: any;
        dto: AssignAttributeToVariantDto;
    }): Promise<import("./entities/product-variant-attribute.entity").ProductVariantAttribute | {
        message: string;
        id: string;
    }>;
    getProductWithVariants(data: {
        productId: string;
    }): Promise<{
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
    searchProducts(data: {
        query: string;
    }): Promise<{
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
    }>;
    getProductImage(data: {
        productId: string;
    }): Promise<{
        imageUrl: any;
    }>;
    getProductVariantImage(data: {
        variantId: string;
    }): Promise<{
        imageUrl: any;
    }>;
    getVariantAttributes(data: {
        variantId: string;
    }): Promise<{}>;
}
