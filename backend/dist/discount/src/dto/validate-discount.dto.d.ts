export declare class DiscountItemDto {
    productId: number;
    categoryId?: number;
    subcategoryId?: number;
    price: number;
    quantity: number;
}
export declare class ValidateDiscountDto {
    code: string;
    userId: number;
    items: DiscountItemDto[];
}
