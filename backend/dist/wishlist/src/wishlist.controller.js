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
exports.WishlistController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const wishlist_service_1 = require("./wishlist.service");
let WishlistController = class WishlistController {
    wishlistService;
    constructor(wishlistService) {
        this.wishlistService = wishlistService;
    }
    async getUserWishlist(data) {
        return this.wishlistService.getUserWishlist(data.userId);
    }
    async addToWishlist(data) {
        return this.wishlistService.addToWishlist(data.userId, data.productId, data.variantId);
    }
    async removeFromWishlist(data) {
        await this.wishlistService.removeFromWishlist(data.userId, data.itemId);
        return { message: 'Item removed from wishlist successfully' };
    }
    async getWishlistItems(data) {
        return this.wishlistService.getWishlistItems(data.userId);
    }
    async isInWishlist(data) {
        return this.wishlistService.isInWishlist(data.userId, data.productId, data.variantId);
    }
    async clearWishlist(data) {
        await this.wishlistService.clearWishlist(data.userId);
        return { message: 'Wishlist cleared successfully' };
    }
    async getWishlistStats(data) {
        return this.wishlistService.getWishlistStats(data.userId);
    }
    async moveToCart(data) {
        return this.wishlistService.moveToCart(data.userId, data.itemId);
    }
    async getWishlistById(data) {
        return this.wishlistService.getWishlistById(data.wishlistId);
    }
    async getAllWishlists() {
        return this.wishlistService.getAllWishlists();
    }
};
exports.WishlistController = WishlistController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-user-wishlist' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "getUserWishlist", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'add-to-wishlist' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "addToWishlist", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'remove-from-wishlist' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "removeFromWishlist", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-wishlist-items' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "getWishlistItems", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'is-in-wishlist' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "isInWishlist", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'clear-wishlist' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "clearWishlist", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-wishlist-stats' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "getWishlistStats", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'move-wishlist-to-cart' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "moveToCart", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-wishlist-by-id' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "getWishlistById", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-all-wishlists' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WishlistController.prototype, "getAllWishlists", null);
exports.WishlistController = WishlistController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __metadata("design:paramtypes", [wishlist_service_1.WishlistService])
], WishlistController);
//# sourceMappingURL=wishlist.controller.js.map