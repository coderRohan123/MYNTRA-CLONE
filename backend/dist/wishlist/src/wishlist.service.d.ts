import { Repository } from 'typeorm';
import { Wishlist } from './entities/wishlist.entity';
import { WishlistItem } from './entities/wishlist-item.entity';
export declare class WishlistService {
    private wishlistRepository;
    private wishlistItemRepository;
    constructor(wishlistRepository: Repository<Wishlist>, wishlistItemRepository: Repository<WishlistItem>);
    getUserWishlist(userId: string): Promise<any>;
    addToWishlist(userId: string, productId: string, variantId?: string): Promise<WishlistItem>;
    removeFromWishlist(userId: string, itemId: string): Promise<void>;
    getWishlistItems(userId: string): Promise<WishlistItem[]>;
    isInWishlist(userId: string, productId: string, variantId?: string): Promise<boolean>;
    clearWishlist(userId: string): Promise<void>;
    getWishlistStats(userId: string): Promise<{
        totalItems: number;
        totalProducts: number;
        totalVariants: number;
    }>;
    moveToCart(userId: string, itemId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getWishlistById(wishlistId: string): Promise<Wishlist>;
    getAllWishlists(): Promise<Wishlist[]>;
}
