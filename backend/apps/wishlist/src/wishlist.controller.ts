import { Controller, ValidationPipe, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { WishlistService } from './wishlist.service';

@Controller()
@UsePipes(new ValidationPipe({ transform: true }))
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  // Get user's wishlist
  @MessagePattern({ cmd: 'get-user-wishlist' })
  async getUserWishlist(@Payload() data: { userId: string }) {
    return this.wishlistService.getUserWishlist(data.userId);
  }

  // Add item to wishlist
  @MessagePattern({ cmd: 'add-to-wishlist' })
  async addToWishlist(@Payload() data: { 
    userId: string; 
    productId: string; 
    variantId?: string; 
  }) {
    return this.wishlistService.addToWishlist(data.userId, data.productId, data.variantId);
  }

  // Remove item from wishlist
  @MessagePattern({ cmd: 'remove-from-wishlist' })
  async removeFromWishlist(@Payload() data: { 
    userId: string; 
    itemId: string; 
  }) {
    await this.wishlistService.removeFromWishlist(data.userId, data.itemId);
    return { message: 'Item removed from wishlist successfully' };
  }

  // Get wishlist items
  @MessagePattern({ cmd: 'get-wishlist-items' })
  async getWishlistItems(@Payload() data: { userId: string }) {
    return this.wishlistService.getWishlistItems(data.userId);
  }

  // Check if product is in wishlist
  @MessagePattern({ cmd: 'is-in-wishlist' })
  async isInWishlist(@Payload() data: { 
    userId: string; 
    productId: string; 
    variantId?: string; 
  }) {
    return this.wishlistService.isInWishlist(data.userId, data.productId, data.variantId);
  }

  // Clear wishlist
  @MessagePattern({ cmd: 'clear-wishlist' })
  async clearWishlist(@Payload() data: { userId: string }) {
    await this.wishlistService.clearWishlist(data.userId);
    return { message: 'Wishlist cleared successfully' };
  }

  // Get wishlist statistics
  @MessagePattern({ cmd: 'get-wishlist-stats' })
  async getWishlistStats(@Payload() data: { userId: string }) {
    return this.wishlistService.getWishlistStats(data.userId);
  }

  // Move item to cart
  @MessagePattern({ cmd: 'move-wishlist-to-cart' })
  async moveToCart(@Payload() data: { 
    userId: string; 
    itemId: string; 
  }) {
    return this.wishlistService.moveToCart(data.userId, data.itemId);
  }

  // Admin: Get wishlist by ID
  @MessagePattern({ cmd: 'get-wishlist-by-id' })
  async getWishlistById(@Payload() data: { wishlistId: string }) {
    return this.wishlistService.getWishlistById(data.wishlistId);
  }

  // Admin: Get all wishlists
  @MessagePattern({ cmd: 'get-all-wishlists' })
  async getAllWishlists() {
    return this.wishlistService.getAllWishlists();
  }
}
