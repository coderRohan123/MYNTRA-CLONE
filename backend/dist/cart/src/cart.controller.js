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
exports.CartController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const cart_service_1 = require("./cart.service");
let CartController = class CartController {
    cartService;
    constructor(cartService) {
        this.cartService = cartService;
    }
    async getCart(data) {
        return this.cartService.getCartByUser(data.userId);
    }
    async getEnrichedCart(data) {
        return this.cartService.getEnrichedCartByUser(data.userId);
    }
    async addItem(data) {
        return this.cartService.addItemToCart(data.userId, data.dto);
    }
    async updateItem(data) {
        return this.cartService.updateCartItem(data.userId, data.cartItemId, data.dto);
    }
    async removeItem(data) {
        return this.cartService.removeCartItem(data.userId, data.cartItemId);
    }
    async clearCart(data) {
        return this.cartService.clearCart(data.userId);
    }
    async getCartItem(data) {
        return this.cartService.getCartItemById(data.cartItemId);
    }
    async getCartSummary(data) {
        return this.cartService.getCartSummary(data.userId);
    }
    async mergeCarts(data) {
        return this.cartService.mergeCarts(data.userId, data.guestCartItems);
    }
    async validateCart(data) {
        return this.cartService.validateCartItems(data.userId);
    }
    async cleanupExpiredCarts() {
        return this.cartService.cleanupExpiredCarts();
    }
    async validateDiscountCode(data) {
        return this.cartService.validateDiscountCode(data.userId, data.discountCode);
    }
    async getCartWithDiscountPreview(data) {
        return this.cartService.getCartWithDiscountPreview(data.userId, data.discountCode);
    }
};
exports.CartController = CartController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-cart' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "getCart", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-enriched-cart' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "getEnrichedCart", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'add-cart-item' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "addItem", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-cart-item' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "updateItem", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'remove-cart-item' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "removeItem", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'clear-cart' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "clearCart", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-cart-item' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "getCartItem", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-cart-summary' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "getCartSummary", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'merge-carts' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "mergeCarts", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'validate-cart' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "validateCart", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'cleanup-expired-carts' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CartController.prototype, "cleanupExpiredCarts", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'validate-discount-code' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "validateDiscountCode", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-cart-with-discount-preview' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartController.prototype, "getCartWithDiscountPreview", null);
exports.CartController = CartController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [cart_service_1.CartService])
], CartController);
//# sourceMappingURL=cart.controller.js.map