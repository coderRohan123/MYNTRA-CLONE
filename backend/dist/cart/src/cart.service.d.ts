import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { AddCartItemDto, UpdateCartItemDto } from './dto';
import { ClientProxy } from '@nestjs/microservices';
export declare class CartService {
    private readonly cartRepository;
    private readonly cartItemRepository;
    private readonly catalogClient;
    private readonly imageClient;
    private discountClient;
    constructor(cartRepository: Repository<Cart>, cartItemRepository: Repository<CartItem>, catalogClient: ClientProxy, imageClient: ClientProxy);
    private validateProductAndVariant;
    getCartByUser(userId: string): Promise<Cart | null>;
    addItemToCart(userId: string, dto: AddCartItemDto): Promise<Cart | null>;
    updateCartItem(userId: string, cartItemId: string, dto: UpdateCartItemDto): Promise<Cart | null>;
    removeCartItem(userId: string, cartItemId: string): Promise<Cart | null>;
    clearCart(userId: string): Promise<Cart | null>;
    getCartItemById(cartItemId: string): Promise<CartItem | null>;
    getCartSummary(userId: string): Promise<{
        totalItems: number;
        totalValue: number;
        itemCount: number;
    }>;
    mergeCarts(userId: string, guestCartItems: AddCartItemDto[]): Promise<Cart | null>;
    validateCartItems(userId: string): Promise<{
        valid: boolean;
        invalidItems: string[];
        message?: string;
    }>;
    cleanupExpiredCarts(): Promise<{
        deleted: number;
    }>;
    getEnrichedCartByUser(userId: string): Promise<any>;
    validateDiscountCode(userId: string, discountCode: string): Promise<any>;
    getCartWithDiscountPreview(userId: string, discountCode?: string): Promise<any>;
}
