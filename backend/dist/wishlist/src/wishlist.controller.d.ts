import { WishlistService } from './wishlist.service';
export declare class WishlistController {
    private readonly wishlistService;
    constructor(wishlistService: WishlistService);
    getUserWishlist(data: {
        userId: string;
    }): Promise<any>;
    addToWishlist(data: {
        userId: string;
        productId: string;
        variantId?: string;
    }): Promise<import("./entities/wishlist-item.entity").WishlistItem>;
    removeFromWishlist(data: {
        userId: string;
        itemId: string;
    }): Promise<{
        message: string;
    }>;
    getWishlistItems(data: {
        userId: string;
    }): Promise<import("./entities/wishlist-item.entity").WishlistItem[]>;
    isInWishlist(data: {
        userId: string;
        productId: string;
        variantId?: string;
    }): Promise<boolean>;
    clearWishlist(data: {
        userId: string;
    }): Promise<{
        message: string;
    }>;
    getWishlistStats(data: {
        userId: string;
    }): Promise<{
        totalItems: number;
        totalProducts: number;
        totalVariants: number;
    }>;
    moveToCart(data: {
        userId: string;
        itemId: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    getWishlistById(data: {
        wishlistId: string;
    }): Promise<import("./entities/wishlist.entity").Wishlist>;
    getAllWishlists(): Promise<import("./entities/wishlist.entity").Wishlist[]>;
}
