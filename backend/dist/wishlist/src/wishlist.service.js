"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WishlistService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const wishlist_entity_1 = require("./entities/wishlist.entity");
const wishlist_item_entity_1 = require("./entities/wishlist-item.entity");
const microservices_1 = require("@nestjs/microservices");
let WishlistService = class WishlistService {
    wishlistRepository;
    wishlistItemRepository;
    constructor(wishlistRepository, wishlistItemRepository) {
        this.wishlistRepository = wishlistRepository;
        this.wishlistItemRepository = wishlistItemRepository;
    }
    async getUserWishlist(userId) {
        let wishlist = await this.wishlistRepository.findOne({
            where: { userId },
        });
        if (!wishlist) {
            wishlist = this.wishlistRepository.create({ userId });
            wishlist = await this.wishlistRepository.save(wishlist);
        }
        const items = await this.wishlistItemRepository.find({
            where: { wishlistId: wishlist.id },
            order: { createdAt: 'DESC' },
        });
        return { ...wishlist, items };
    }
    async addToWishlist(userId, productId, variantId) {
        try {
            const wishlist = await this.getUserWishlist(userId);
            const existingItem = await this.wishlistItemRepository.findOne({
                where: {
                    wishlistId: wishlist.id,
                    productId,
                    ...(variantId ? { variantId } : {}),
                },
            });
            if (existingItem) {
                throw new microservices_1.RpcException('Item already exists in wishlist');
            }
            const wishlistItem = this.wishlistItemRepository.create({
                wishlistId: wishlist.id,
                productId,
                variantId,
            });
            return await this.wishlistItemRepository.save(wishlistItem);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to add item to wishlist: ' + error.message);
        }
    }
    async removeFromWishlist(userId, itemId) {
        try {
            const wishlist = await this.getUserWishlist(userId);
            const item = await this.wishlistItemRepository.findOne({
                where: {
                    id: itemId,
                    wishlistId: wishlist.id,
                },
            });
            if (!item) {
                throw new microservices_1.RpcException('Wishlist item not found');
            }
            await this.wishlistItemRepository.remove(item);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to remove item from wishlist: ' + error.message);
        }
    }
    async getWishlistItems(userId) {
        try {
            const wishlist = await this.getUserWishlist(userId);
            return await this.wishlistItemRepository.find({
                where: { wishlistId: wishlist.id },
                order: { createdAt: 'DESC' },
            });
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get wishlist items: ' + error.message);
        }
    }
    async isInWishlist(userId, productId, variantId) {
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
        }
        catch (error) {
            return false;
        }
    }
    async clearWishlist(userId) {
        try {
            const wishlist = await this.getUserWishlist(userId);
            await this.wishlistItemRepository.delete({
                wishlistId: wishlist.id,
            });
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to clear wishlist: ' + error.message);
        }
    }
    async getWishlistStats(userId) {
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
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get wishlist stats: ' + error.message);
        }
    }
    async moveToCart(userId, itemId) {
        try {
            const wishlist = await this.getUserWishlist(userId);
            const item = await this.wishlistItemRepository.findOne({
                where: {
                    id: itemId,
                    wishlistId: wishlist.id,
                },
            });
            if (!item) {
                throw new microservices_1.RpcException('Wishlist item not found');
            }
            await this.wishlistItemRepository.remove(item);
            return {
                success: true,
                message: 'Item moved to cart successfully',
            };
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to move item to cart: ' + error.message);
        }
    }
    async getWishlistById(wishlistId) {
        try {
            const wishlist = await this.wishlistRepository.findOne({
                where: { id: wishlistId },
            });
            if (!wishlist) {
                throw new microservices_1.RpcException('Wishlist not found');
            }
            return wishlist;
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to get wishlist: ' + error.message);
        }
    }
    async getAllWishlists() {
        try {
            return await this.wishlistRepository.find({
                order: { createdAt: 'DESC' },
            });
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get all wishlists: ' + error.message);
        }
    }
};
exports.WishlistService = WishlistService;
exports.WishlistService = WishlistService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(wishlist_entity_1.Wishlist)),
    __param(1, (0, typeorm_1.InjectRepository)(wishlist_item_entity_1.WishlistItem)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], WishlistService);
//# sourceMappingURL=wishlist.service.js.map