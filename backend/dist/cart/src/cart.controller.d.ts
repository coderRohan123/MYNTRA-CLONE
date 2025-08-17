import { CartService } from './cart.service';
import { AddCartItemDto, UpdateCartItemDto } from './dto';
export declare class CartController {
    private readonly cartService;
    constructor(cartService: CartService);
    getCart(data: {
        userId: string;
    }): Promise<import("./entities/cart.entity").Cart | null>;
    getEnrichedCart(data: {
        userId: string;
    }): Promise<any>;
    addItem(data: {
        userId: string;
        dto: AddCartItemDto;
    }): Promise<import("./entities/cart.entity").Cart | null>;
    updateItem(data: {
        userId: string;
        cartItemId: string;
        dto: UpdateCartItemDto;
    }): Promise<import("./entities/cart.entity").Cart | null>;
    removeItem(data: {
        userId: string;
        cartItemId: string;
    }): Promise<import("./entities/cart.entity").Cart | null>;
    clearCart(data: {
        userId: string;
    }): Promise<import("./entities/cart.entity").Cart | null>;
    getCartItem(data: {
        cartItemId: string;
    }): Promise<import("./entities/cart-item.entity").CartItem | null>;
    getCartSummary(data: {
        userId: string;
    }): Promise<{
        totalItems: number;
        totalValue: number;
        itemCount: number;
    }>;
    mergeCarts(data: {
        userId: string;
        guestCartItems: AddCartItemDto[];
    }): Promise<import("./entities/cart.entity").Cart | null>;
    validateCart(data: {
        userId: string;
    }): Promise<{
        valid: boolean;
        invalidItems: string[];
        message?: string;
    }>;
    cleanupExpiredCarts(): Promise<{
        deleted: number;
    }>;
    validateDiscountCode(data: {
        userId: string;
        discountCode: string;
    }): Promise<any>;
    getCartWithDiscountPreview(data: {
        userId: string;
        discountCode?: string;
    }): Promise<any>;
}
