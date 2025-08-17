import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wishlist } from './entities/wishlist.entity';
import { WishlistItem } from './entities/wishlist-item.entity';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(Wishlist)
    private wishlistRepository: Repository<Wishlist>,
    @InjectRepository(WishlistItem)
    private wishlistItemRepository: Repository<WishlistItem>,
  ) {}

  // Get or create user's wishlist
  async getUserWishlist(userId: string): Promise<any> {
    let wishlist = await this.wishlistRepository.findOne({
      where: { userId },
    });

    if (!wishlist) {
      wishlist = this.wishlistRepository.create({ userId });
      wishlist = await this.wishlistRepository.save(wishlist);
    }

    // Fetch items for this wishlist
    const items = await this.wishlistItemRepository.find({
      where: { wishlistId: wishlist.id },
      order: { createdAt: 'DESC' },
    });

    // Attach items to wishlist object
    return { ...wishlist, items };
  }

  // Add item to wishlist
  async addToWishlist(userId: string, productId: string, variantId?: string): Promise<WishlistItem> {
    try {
      // Get or create user's wishlist
      const wishlist = await this.getUserWishlist(userId);

      // Check if item already exists in wishlist
      const existingItem = await this.wishlistItemRepository.findOne({
        where: {
          wishlistId: wishlist.id,
          productId,
          ...(variantId ? { variantId } : {}),
        },
      });

      if (existingItem) {
        throw new RpcException('Item already exists in wishlist');
      }

      // Create new wishlist item
      const wishlistItem = this.wishlistItemRepository.create({
        wishlistId: wishlist.id,
        productId,
        variantId,
      });

      return await this.wishlistItemRepository.save(wishlistItem);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to add item to wishlist: ' + error.message);
    }
  }

  // Remove item from wishlist
  async removeFromWishlist(userId: string, itemId: string): Promise<void> {
    try {
      const wishlist = await this.getUserWishlist(userId);
      
      const item = await this.wishlistItemRepository.findOne({
        where: {
          id: itemId,
          wishlistId: wishlist.id,
        },
      });

      if (!item) {
        throw new RpcException('Wishlist item not found');
      }

      await this.wishlistItemRepository.remove(item);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to remove item from wishlist: ' + error.message);
    }
  }

  // Get wishlist items with product details
  async getWishlistItems(userId: string): Promise<WishlistItem[]> {
    try {
      const wishlist = await this.getUserWishlist(userId);
      
      return await this.wishlistItemRepository.find({
        where: { wishlistId: wishlist.id },
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new RpcException('Failed to get wishlist items: ' + error.message);
    }
  }

  // Check if product is in user's wishlist
  async isInWishlist(userId: string, productId: string, variantId?: string): Promise<boolean> {
    try {
      const wishlist = await this.getUserWishlist(userId);
      
      const item = await this.wishlistItemRepository.findOne({
        where: {
          wishlistId: wishlist.id,
          productId,
          ...(variantId ? { variantId } : {}),
        },
      });

      return !!item;
    } catch (error) {
      return false;
    }
  }

  // Clear entire wishlist
  async clearWishlist(userId: string): Promise<void> {
    try {
      const wishlist = await this.getUserWishlist(userId);
      
      await this.wishlistItemRepository.delete({
        wishlistId: wishlist.id,
      });
    } catch (error) {
      throw new RpcException('Failed to clear wishlist: ' + error.message);
    }
  }

  // Get wishlist statistics
  async getWishlistStats(userId: string): Promise<{
    totalItems: number;
    totalProducts: number;
    totalVariants: number;
  }> {
    try {
      const wishlist = await this.getUserWishlist(userId);
      
      const items = await this.wishlistItemRepository.find({
        where: { wishlistId: wishlist.id },
      });

      const totalItems = items.length;
      const totalProducts = new Set(items.map(item => item.productId)).size;
      const totalVariants = items.filter(item => item.variantId).length;

      return {
        totalItems,
        totalProducts,
        totalVariants,
      };
    } catch (error) {
      throw new RpcException('Failed to get wishlist stats: ' + error.message);
    }
  }

  // Move wishlist item to cart (remove from wishlist)
  async moveToCart(userId: string, itemId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const wishlist = await this.getUserWishlist(userId);
      
      const item = await this.wishlistItemRepository.findOne({
        where: {
          id: itemId,
          wishlistId: wishlist.id,
        },
      });

      if (!item) {
        throw new RpcException('Wishlist item not found');
      }

      // Remove from wishlist
      await this.wishlistItemRepository.remove(item);

      return {
        success: true,
        message: 'Item moved to cart successfully',
      };
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to move item to cart: ' + error.message);
    }
  }

  // Get wishlist by ID (for admin purposes)
  async getWishlistById(wishlistId: string): Promise<Wishlist> {
    try {
      const wishlist = await this.wishlistRepository.findOne({
        where: { id: wishlistId },
      });

      if (!wishlist) {
        throw new RpcException('Wishlist not found');
      }

      return wishlist;
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to get wishlist: ' + error.message);
    }
  }

  // Get all wishlists (for admin purposes)
  async getAllWishlists(): Promise<Wishlist[]> {
    try {
      return await this.wishlistRepository.find({
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new RpcException('Failed to get all wishlists: ' + error.message);
    }
  }
}
