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
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const cart_entity_1 = require("./entities/cart.entity");
const cart_item_entity_1 = require("./entities/cart-item.entity");
const microservices_1 = require("@nestjs/microservices");
const microservices_2 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
let CartService = class CartService {
    cartRepository;
    cartItemRepository;
    catalogClient;
    imageClient;
    discountClient;
    constructor(cartRepository, cartItemRepository, catalogClient, imageClient) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.catalogClient = catalogClient;
        this.imageClient = imageClient;
        this.discountClient = microservices_2.ClientProxyFactory.create({
            transport: microservices_2.Transport.REDIS,
            options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
        });
    }
    async validateProductAndVariant(productId, variantId) {
        try {
            const product = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product' }, { productId }));
            if (!product) {
                throw new microservices_1.RpcException('Product not found');
            }
            if (!product.isActive) {
                throw new microservices_1.RpcException('Product is not available');
            }
            const variant = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId }));
            if (!variant) {
                throw new microservices_1.RpcException('Product variant not found');
            }
            if (!variant.isActive) {
                throw new microservices_1.RpcException('Product variant is not available');
            }
            if (variant.productId !== productId) {
                throw new microservices_1.RpcException('Variant does not belong to the specified product');
            }
            if (variant.stockQuantity !== undefined && variant.stockQuantity <= 0) {
                throw new microservices_1.RpcException('Product variant is out of stock');
            }
            return {
                product,
                variant,
                currentPrice: variant.price || product.price || '0.00'
            };
        }
        catch (err) {
            if (err.message?.includes('ECONNREFUSED') || err.message?.includes('timeout')) {
                console.warn('Catalog service not available, proceeding without validation');
                return {
                    product: { id: productId, isActive: true },
                    variant: { id: variantId, productId, isActive: true, stockQuantity: 999 },
                    currentPrice: '0.00'
                };
            }
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to validate product: ' + (err.message || 'Internal server error'));
        }
    }
    async getCartByUser(userId) {
        try {
            let cart = await this.cartRepository.findOne({
                where: { userId },
                relations: ['items']
            });
            if (!cart) {
                cart = this.cartRepository.create({ userId, items: [] });
                await this.cartRepository.save(cart);
                cart.items = [];
            }
            return cart;
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to get cart: ' + (err.message || 'Internal server error'));
        }
    }
    async addItemToCart(userId, dto) {
        try {
            if (dto.quantity <= 0) {
                throw new microservices_1.RpcException('Quantity must be greater than 0');
            }
            if (!dto.productId) {
                throw new microservices_1.RpcException('Product ID is required');
            }
            const product = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product' }, { productId: dto.productId }));
            if (!product) {
                throw new microservices_1.RpcException('Product not found');
            }
            if (!product.isActive) {
                throw new microservices_1.RpcException('Product is not available');
            }
            let variant = null;
            let currentPrice = product.basePrice || product.price || '0.00';
            if (product.variants && Array.isArray(product.variants) && product.variants.length > 0) {
                if (!dto.variantId) {
                    throw new microservices_1.RpcException('Variant ID is required for this product');
                }
                variant = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: dto.variantId }));
                if (!variant) {
                    throw new microservices_1.RpcException('Product variant not found');
                }
                if (!variant.isActive) {
                    throw new microservices_1.RpcException('Product variant is not available');
                }
                if (variant.productId !== dto.productId) {
                    throw new microservices_1.RpcException('Variant does not belong to the specified product');
                }
                if (variant.stockQuantity !== undefined && variant.stockQuantity <= 0) {
                    throw new microservices_1.RpcException('Product variant is out of stock');
                }
                currentPrice = variant.price || product.price || '0.00';
                if (variant.stockQuantity !== undefined && dto.quantity > variant.stockQuantity) {
                    throw new microservices_1.RpcException(`Only ${variant.stockQuantity} items available in stock`);
                }
            }
            else {
                variant = null;
                if (product.stockQuantity !== undefined && product.stockQuantity <= 0) {
                    throw new microservices_1.RpcException('Product is out of stock');
                }
                if (product.stockQuantity !== undefined && dto.quantity > product.stockQuantity) {
                    throw new microservices_1.RpcException(`Only ${product.stockQuantity} items available in stock`);
                }
            }
            let cart = await this.cartRepository.findOne({
                where: { userId },
                relations: ['items']
            });
            if (!cart) {
                cart = this.cartRepository.create({ userId, items: [] });
                await this.cartRepository.save(cart);
            }
            const normVariantId = dto.variantId ?? null;
            let existingItem = cart.items.find(i => i.productId === dto.productId && ((i.variantId ?? null) === normVariantId));
            if (existingItem) {
                const newTotalQuantity = existingItem.quantity + dto.quantity;
                if (variant && variant.stockQuantity !== undefined && newTotalQuantity > variant.stockQuantity) {
                    throw new microservices_1.RpcException(`Cannot add ${dto.quantity} more items. Only ${variant.stockQuantity - existingItem.quantity} additional items available`);
                }
                if (!variant && product.stockQuantity !== undefined && newTotalQuantity > product.stockQuantity) {
                    throw new microservices_1.RpcException(`Cannot add ${dto.quantity} more items. Only ${product.stockQuantity - existingItem.quantity} additional items available`);
                }
                existingItem.quantity = newTotalQuantity;
                existingItem.unitPrice = currentPrice;
                if (dto.variantSku) {
                    existingItem.variantSku = dto.variantSku;
                }
                await this.cartItemRepository.save(existingItem);
            }
            else {
                const newItem = this.cartItemRepository.create({
                    cartId: cart.id,
                    productId: dto.productId,
                    variantId: dto.variantId,
                    quantity: dto.quantity,
                    unitPrice: currentPrice,
                    variantSku: dto.variantSku,
                });
                await this.cartItemRepository.save(newItem);
            }
            return this.getCartByUser(userId);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to add item to cart: ' + (err.message || 'Internal server error'));
        }
    }
    async updateCartItem(userId, cartItemId, dto) {
        try {
            if (dto.quantity <= 0) {
                throw new microservices_1.RpcException('Quantity must be greater than 0');
            }
            const cart = await this.cartRepository.findOne({
                where: { userId },
                relations: ['items']
            });
            if (!cart) {
                throw new microservices_1.RpcException('Cart not found');
            }
            const item = cart.items.find(i => i.id === cartItemId);
            if (!item) {
                throw new microservices_1.RpcException('Cart item not found');
            }
            const variant = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId }));
            if (variant && variant.stockQuantity !== undefined && dto.quantity > variant.stockQuantity) {
                throw new microservices_1.RpcException(`Only ${variant.stockQuantity} items available in stock`);
            }
            item.quantity = dto.quantity;
            await this.cartItemRepository.save(item);
            return this.getCartByUser(userId);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to update cart item: ' + (err.message || 'Internal server error'));
        }
    }
    async removeCartItem(userId, cartItemId) {
        try {
            const cart = await this.cartRepository.findOne({
                where: { userId },
                relations: ['items']
            });
            if (!cart) {
                throw new microservices_1.RpcException('Cart not found');
            }
            const item = cart.items.find(i => i.id === cartItemId);
            if (!item) {
                throw new microservices_1.RpcException('Cart item not found');
            }
            await this.cartItemRepository.remove(item);
            return this.getCartByUser(userId);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to remove cart item: ' + (err.message || 'Internal server error'));
        }
    }
    async clearCart(userId) {
        try {
            const cart = await this.cartRepository.findOne({
                where: { userId },
                relations: ['items']
            });
            if (!cart) {
                throw new microservices_1.RpcException('Cart not found');
            }
            if (cart.items.length > 0) {
                await this.cartItemRepository.remove(cart.items);
            }
            return this.getCartByUser(userId);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to clear cart: ' + (err.message || 'Internal server error'));
        }
    }
    async getCartItemById(cartItemId) {
        try {
            return this.cartItemRepository.findOne({ where: { id: cartItemId } });
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to get cart item: ' + (err.message || 'Internal server error'));
        }
    }
    async getCartSummary(userId) {
        try {
            const cart = await this.getCartByUser(userId);
            if (!cart || !cart.items) {
                return { totalItems: 0, totalValue: 0, itemCount: 0 };
            }
            let totalItems = 0;
            let totalValue = 0;
            const itemCount = cart.items.length;
            for (const item of cart.items) {
                totalItems += item.quantity;
                if (item.unitPrice) {
                    totalValue += parseFloat(item.unitPrice) * item.quantity;
                }
            }
            return { totalItems, totalValue, itemCount };
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to get cart summary: ' + (err.message || 'Internal server error'));
        }
    }
    async mergeCarts(userId, guestCartItems) {
        try {
            for (const item of guestCartItems) {
                await this.addItemToCart(userId, item);
            }
            return this.getCartByUser(userId);
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to merge carts: ' + (err.message || 'Internal server error'));
        }
    }
    async validateCartItems(userId) {
        try {
            const cart = await this.getCartByUser(userId);
            if (!cart || !cart.items) {
                return { valid: true, invalidItems: [] };
            }
            const invalidItems = [];
            for (const item of cart.items) {
                try {
                    const { product, variant } = await this.validateProductAndVariant(item.productId, item.variantId);
                    if (item.quantity <= 0) {
                        invalidItems.push(item.id);
                        continue;
                    }
                    if (variant.stockQuantity !== undefined && item.quantity > variant.stockQuantity) {
                        invalidItems.push(item.id);
                        continue;
                    }
                    const currentPrice = variant.price || product.price || '0.00';
                    const priceDiff = Math.abs(parseFloat(currentPrice) - parseFloat(item.unitPrice || '0'));
                    if (priceDiff > 0.01) {
                        item.unitPrice = currentPrice;
                        await this.cartItemRepository.save(item);
                    }
                }
                catch (err) {
                    invalidItems.push(item.id);
                }
            }
            return {
                valid: invalidItems.length === 0,
                invalidItems,
                message: invalidItems.length > 0 ? 'Some items in your cart are invalid or out of stock' : undefined
            };
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to validate cart: ' + (err.message || 'Internal server error'));
        }
    }
    async cleanupExpiredCarts() {
        try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const result = await this.cartRepository
                .createQueryBuilder('cart')
                .where('cart.updatedAt < :date', { date: thirtyDaysAgo })
                .delete()
                .execute();
            return { deleted: result.affected || 0 };
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to cleanup expired carts: ' + (err.message || 'Internal server error'));
        }
    }
    async getEnrichedCartByUser(userId) {
        try {
            const cart = await this.getCartByUser(userId);
            if (!cart || !cart.items) {
                return cart;
            }
            const enrichedItems = await Promise.all(cart.items.map(async (item) => {
                try {
                    const product = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId }));
                    const variant = item.variantId ? await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId })) : null;
                    const primaryImage = await (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'get-primary-image' }, { entityType: 'PRODUCT', entityId: product.id }));
                    let attributes = {};
                    if (variant) {
                        try {
                            const variantAttributes = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-variant-attributes' }, { variantId: item.variantId }));
                            if (variantAttributes) {
                                attributes = variantAttributes;
                            }
                        }
                        catch (attrErr) {
                            console.warn('Failed to get variant attributes:', attrErr.message);
                        }
                    }
                    const price = variant && variant.price ? variant.price : (product.basePrice || '0.00');
                    return {
                        ...item,
                        product: product ? {
                            id: product.id,
                            name: product.name,
                            description: product.description,
                            basePrice: product.basePrice,
                            slug: product.slug,
                            metaTitle: product.metaTitle,
                            metaDescription: product.metaDescription
                        } : null,
                        variant: variant ? {
                            id: variant.id,
                            sku: variant.sku,
                            price: variant.price,
                            stockQuantity: variant.stockQuantity,
                            isActive: variant.isActive
                        } : null,
                        attributes,
                        productImage: primaryImage?.url || null,
                        productPrice: product.basePrice || '0.00',
                        variantPrice: variant && variant.price ? variant.price : undefined,
                        price
                    };
                }
                catch (err) {
                    console.warn(`Failed to enrich cart item ${item.id}:`, err.message);
                    return {
                        ...item,
                        product: null,
                        variant: null,
                        attributes: {},
                        error: 'Product or variant not available'
                    };
                }
            }));
            return {
                ...cart,
                items: enrichedItems
            };
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to get enriched cart: ' + (err.message || 'Internal server error'));
        }
    }
    async validateDiscountCode(userId, discountCode) {
        try {
            const cart = await this.getCartByUser(userId);
            if (!cart || !cart.items || cart.items.length === 0) {
                return {
                    isValid: false,
                    message: 'Cart is empty'
                };
            }
            const items = await Promise.all(cart.items.map(async (item) => {
                const product = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId }));
                return {
                    productId: Number(item.productId),
                    categoryId: product.categoryId ? Number(product.categoryId) : undefined,
                    subcategoryId: product.subcategoryId ? Number(product.subcategoryId) : undefined,
                    price: parseFloat(item.unitPrice || '0'),
                    quantity: item.quantity
                };
            }));
            const discountResult = await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'validate-discount' }, {
                code: discountCode,
                userId: parseInt(userId),
                items
            }));
            return discountResult;
        }
        catch (err) {
            console.warn('Discount validation failed:', err.message);
            return {
                isValid: false,
                message: err.message || 'Failed to validate discount code'
            };
        }
    }
    async getCartWithDiscountPreview(userId, discountCode) {
        try {
            const enrichedCart = await this.getEnrichedCartByUser(userId);
            const cartSummary = await this.getCartSummary(userId);
            let discountInfo = null;
            if (discountCode) {
                discountInfo = await this.validateDiscountCode(userId, discountCode);
            }
            return {
                ...enrichedCart,
                summary: {
                    ...cartSummary,
                    discount: discountInfo,
                    finalAmount: discountInfo?.isValid ? discountInfo.finalAmount : cartSummary.totalValue
                }
            };
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to get cart with discount preview: ' + (err.message || 'Internal server error'));
        }
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(cart_entity_1.Cart)),
    __param(1, (0, typeorm_1.InjectRepository)(cart_item_entity_1.CartItem)),
    __param(2, (0, common_1.Inject)('CATALOG_SERVICE')),
    __param(3, (0, common_1.Inject)('IMAGE_SERVICE')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        microservices_2.ClientProxy,
        microservices_2.ClientProxy])
], CartService);
//# sourceMappingURL=cart.service.js.map