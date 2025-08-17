export declare class ListProductsDto {
    page?: number;
    limit?: number;
    categoryId?: number;
    subcategoryId?: number;
    sortBy?: string;
    sortOrder?: string;
    search?: string;
    minPrice?: string;
    maxPrice?: string;
    colour?: string;
    inStock?: boolean;
    onSale?: boolean;
}
