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
exports.ApiGatewayController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const auth_guard_1 = require("./auth.guard");
const platform_express_1 = require("@nestjs/platform-express");
let ApiGatewayController = class ApiGatewayController {
    authClient;
    cartClient;
    catalogClient;
    orderClient;
    discountClient;
    imageClient;
    paymentClient;
    wishlistClient;
    notificationClient;
    profileClient;
    reviewClient;
    constructor(authClient, cartClient, catalogClient, orderClient, discountClient, imageClient, paymentClient, wishlistClient, notificationClient, profileClient, reviewClient) {
        this.authClient = authClient;
        this.cartClient = cartClient;
        this.catalogClient = catalogClient;
        this.orderClient = orderClient;
        this.discountClient = discountClient;
        this.imageClient = imageClient;
        this.paymentClient = paymentClient;
        this.wishlistClient = wishlistClient;
        this.notificationClient = notificationClient;
        this.profileClient = profileClient;
        this.reviewClient = reviewClient;
    }
    async getApiGateway() {
        return { message: 'API Gateway is running' };
    }
    async register(registerData) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'register' }, registerData));
    }
    async login(loginData) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'login' }, loginData));
    }
    async logout(req) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'revoke-token' }, { refreshToken: req.body.refreshToken }));
    }
    async softDeleteUser(req, userId) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'soft-delete-user' }, { userId }));
    }
    async restoreUser(req, userId) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'restore-user' }, { userId }));
    }
    async refreshToken(refreshData) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'refresh-token' }, refreshData));
    }
    async revokeToken(req, revokeData) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'revoke-token' }, revokeData));
    }
    async getUserByEmail(req, email) {
        const user = await (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'get-user-by-email' }, { email }));
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async getUserById(req, userId) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'get-user-by-id' }, { userId }));
    }
    async updateUser(req, updateData) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'update-user' }, { ...updateData, userId: req.user.id }));
    }
    async changePassword(req, passwordData) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'change-password' }, { ...passwordData, userId: req.user.id }));
    }
    async createRole(req, roleData) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'create-role' }, roleData));
    }
    async deleteRole(req, roleId) {
        if (!req.user.roles.includes('admin')) {
            throw new common_1.UnauthorizedException('Admin access required');
        }
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'delete-role' }, { roleId }));
    }
    async assignRole(req, assignData) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'assign-role' }, assignData));
    }
    async unassignRole(req, unassignData) {
        if (!req.user.roles.includes('admin')) {
            throw new common_1.UnauthorizedException('Admin access required');
        }
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'unassign-role' }, unassignData));
    }
    async listRoles(req) {
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'list-roles' }, {}));
    }
    async listUsersWithSpecialRoles(req) {
        if (!req.user.roles.includes('admin')) {
            throw new common_1.UnauthorizedException('Admin access required');
        }
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'list-users-with-special-roles' }, {}));
    }
    async listSoftDeletedUsers(req) {
        if (!req.user.roles.includes('admin')) {
            throw new common_1.UnauthorizedException('Admin access required');
        }
        return (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'list-soft-deleted-users' }, {}));
    }
    async getUserCount() {
        return await (0, rxjs_1.firstValueFrom)(this.authClient.send({ cmd: 'get-users-count' }, {}));
    }
    async getCart(req) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'get-cart' }, { userId: req.user.id }));
    }
    async getEnrichedCart(req) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'get-enriched-cart' }, { userId: req.user.id }));
    }
    async addToCart(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'add-cart-item' }, { userId: req.user.id, dto: body }));
    }
    async updateCartItem(req, itemId, body) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'update-cart-item' }, { userId: req.user.id, cartItemId: itemId, dto: body }));
    }
    async removeFromCart(req, itemId) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'remove-cart-item' }, { userId: req.user.id, cartItemId: itemId }));
    }
    async clearCart(req) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'clear-cart' }, { userId: req.user.id }));
    }
    async getCartItem(req, itemId) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'get-cart-item' }, { cartItemId: itemId }));
    }
    async getCartSummary(req) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'get-cart-summary' }, { userId: req.user.id }));
    }
    async validateCart(req) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'validate-cart' }, { userId: req.user.id }));
    }
    async mergeCarts(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'merge-carts' }, { userId: req.user.id, guestCartItems: body.guestCartItems }));
    }
    async validateDiscountCode(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'validate-discount-code' }, { userId: req.user.id, discountCode: body.discountCode }));
    }
    async getCartWithDiscountPreview(req, discountCode) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'get-cart-with-discount-preview' }, { userId: req.user.id, discountCode }));
    }
    async cleanupExpiredCarts(req) {
        return (0, rxjs_1.firstValueFrom)(this.cartClient.send({ cmd: 'cleanup-expired-carts' }, {}));
    }
    async getProducts(query) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'list-products' }, query));
    }
    async getProduct(productId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product' }, { productId }));
    }
    async getProductWithVariants(productId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product-with-variants' }, { productId }));
    }
    async getProductImage(productId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product-image' }, { productId }));
    }
    async createProduct(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'create-product' }, { user: req.user, dto: body }));
    }
    async updateProduct(req, productId, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'update-product' }, { user: req.user, productId, dto: body }));
    }
    async deleteProduct(req, productId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'delete-product' }, { user: req.user, productId }));
    }
    async getCategories() {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'list-categories' }, {}));
    }
    async getCategory(categoryId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-category' }, { categoryId }));
    }
    async createCategory(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'create-category' }, { user: req.user, dto: body }));
    }
    async updateCategory(req, categoryId, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'update-category' }, { user: req.user, categoryId, dto: body }));
    }
    async deleteCategory(req, categoryId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'delete-category' }, { user: req.user, categoryId }));
    }
    async getSubcategories(categoryId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'list-subcategories' }, { categoryId }));
    }
    async getSubcategory(subcategoryId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-subcategory' }, { subcategoryId }));
    }
    async createSubcategory(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'create-subcategory' }, { user: req.user, dto: body }));
    }
    async updateSubcategory(req, subcategoryId, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'update-subcategory' }, { user: req.user, subcategoryId, dto: body }));
    }
    async deleteSubcategory(req, subcategoryId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'delete-subcategory' }, { user: req.user, subcategoryId }));
    }
    async getProductVariant(variantId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId }));
    }
    async getProductVariantImage(variantId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product-variant-image' }, { variantId }));
    }
    async getVariantAttributes(variantId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-variant-attributes' }, { variantId }));
    }
    async listProductVariants(productId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'list-product-variants' }, { productId }));
    }
    async createProductVariant(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'create-product-variant' }, { user: req.user, dto: body }));
    }
    async updateProductVariant(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'update-product-variant' }, { user: req.user, dto: body }));
    }
    async deleteProductVariant(req, variantId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'delete-product-variant' }, { user: req.user, variantId }));
    }
    async listAttributes() {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'list-attributes' }, {}));
    }
    async listAttributeValues(attributeId) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'list-attribute-values' }, { attributeId }));
    }
    async createAttribute(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'create-attribute' }, { user: req.user, dto: body }));
    }
    async createAttributeValue(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'create-attribute-value' }, { user: req.user, dto: body }));
    }
    async assignAttributeToVariant(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'assign-attribute-to-variant' }, { user: req.user, dto: body }));
    }
    async searchProducts(query) {
        return (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'search-products' }, { query }));
    }
    async listDiscounts() {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'list-discounts' }, {}));
        }
        catch (err) {
            throw err;
        }
    }
    async getActiveDiscounts() {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'get-active-discounts' }, {}));
        }
        catch (err) {
            throw err;
        }
    }
    async getExpiredDiscounts() {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'get-expired-discounts' }, {}));
        }
        catch (err) {
            throw err;
        }
    }
    async getDiscount(id) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'get-discount' }, { id }));
        }
        catch (err) {
            throw err;
        }
    }
    async getDiscountByCode(code) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'get-discount-by-code' }, { code }));
        }
        catch (err) {
            throw err;
        }
    }
    async getDiscountStats(id) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'get-discount-stats' }, { id }));
        }
        catch (err) {
            throw err;
        }
    }
    async getUserDiscountUsage(userId) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'get-user-discount-usage' }, { userId }));
        }
        catch (err) {
            throw err;
        }
    }
    async validateDiscount(body) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'validate-discount' }, body));
        }
        catch (err) {
            throw err;
        }
    }
    async applyDiscount(req, id) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'apply-discount' }, { id, userId: req.user.id }));
        }
        catch (err) {
            throw err;
        }
    }
    async createDiscount(req, body) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'create-discount' }, body));
        }
        catch (err) {
            throw err;
        }
    }
    async updateDiscount(req, id, body) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'update-discount' }, { id, dto: body }));
        }
        catch (err) {
            throw err;
        }
    }
    async deleteDiscount(req, id) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.discountClient.send({ cmd: 'delete-discount' }, { id }));
        }
        catch (err) {
            throw err;
        }
    }
    async createOrder(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.orderClient.send('order.create', { ...body, userId: req.user.id }));
    }
    async listOrders(req, page = 1, limit = 10, status, startDate, endDate) {
        const isAdmin = req.user?.roles?.includes('admin');
        const payload = { page, limit, status, startDate, endDate };
        if (!isAdmin) {
            payload.userId = req.user.id;
        }
        return (0, rxjs_1.firstValueFrom)(this.orderClient.send('order.list', payload));
    }
    async getOrder(req, orderId) {
        return (0, rxjs_1.firstValueFrom)(this.orderClient.send('order.get', { orderId, userId: req.user.id }));
    }
    async getEnrichedOrder(req, orderId) {
        const isAdmin = req.user?.roles?.includes('admin');
        return (0, rxjs_1.firstValueFrom)(this.orderClient.send('order.get-enriched', isAdmin
            ? { orderId }
            : { orderId, userId: req.user.id }));
    }
    async updateOrderStatus(req, orderId, body) {
        const isAdmin = req.user?.roles?.includes('admin');
        return (0, rxjs_1.firstValueFrom)(this.orderClient.send('order.update-status', isAdmin
            ? { orderId, status: body.status }
            : { orderId, userId: req.user.id, status: body.status }));
    }
    async payOrder(req, orderId, body) {
        return (0, rxjs_1.firstValueFrom)(this.orderClient.send('order.pay', {
            orderId,
            userId: req.user.id,
            paymentMethod: body.paymentMethod,
            paymentDetails: body.paymentDetails
        }));
    }
    async refundOrder(req, orderId, body) {
        return (0, rxjs_1.firstValueFrom)(this.orderClient.send('order.refund', {
            orderId,
            userId: req.user.id,
            reason: body.reason,
            amount: body.amount
        }));
    }
    async getUserWishlist(req) {
        const wishlist = await (0, rxjs_1.firstValueFrom)(this.wishlistClient.send({ cmd: 'get-user-wishlist' }, { userId: req.user.id }));
        const enrichedItems = await Promise.all((wishlist.items || []).map(async (item) => {
            let product = null;
            let variant = null;
            try {
                product = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId }));
            }
            catch (e) { }
            if (item.variantId) {
                try {
                    variant = await (0, rxjs_1.firstValueFrom)(this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId }));
                }
                catch (e) { }
            }
            return {
                ...item,
                product,
                variant,
            };
        }));
        return { ...wishlist, items: enrichedItems };
    }
    async addToWishlist(req, body) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.wishlistClient.send({ cmd: 'add-to-wishlist' }, {
                userId: req.user.id,
                productId: body.productId,
                variantId: body.variantId,
            }));
        }
        catch (error) {
            const message = error?.message || 'Failed to add to wishlist';
            throw new common_1.ConflictException(message);
        }
    }
    async removeFromWishlist(req, itemId) {
        return (0, rxjs_1.firstValueFrom)(this.wishlistClient.send({ cmd: 'remove-from-wishlist' }, {
            userId: req.user.id,
            itemId
        }));
    }
    async getWishlistItems(req) {
        return (0, rxjs_1.firstValueFrom)(this.wishlistClient.send({ cmd: 'get-wishlist-items' }, { userId: req.user.id }));
    }
    async clearWishlist(req) {
        return (0, rxjs_1.firstValueFrom)(this.wishlistClient.send({ cmd: 'clear-wishlist' }, { userId: req.user.id }));
    }
    async isInWishlist(req, productId, variantId) {
        return (0, rxjs_1.firstValueFrom)(this.wishlistClient.send({ cmd: 'is-in-wishlist' }, {
            userId: req.user.id,
            productId,
            variantId
        }));
    }
    async getWishlistStats(req) {
        return (0, rxjs_1.firstValueFrom)(this.wishlistClient.send({ cmd: 'get-wishlist-stats' }, { userId: req.user.id }));
    }
    async getUserNotifications(req) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'get-user-notifications' }, { userId: req.user.id }));
    }
    async getNotificationById(req, notificationId) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'get-notification-by-id' }, { notificationId }));
    }
    async markNotificationAsRead(req, notificationId) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'mark-notification-read' }, { notificationId, userId: req.user.id }));
    }
    async getUnreadCount(req) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'get-unread-count' }, { userId: req.user.id }));
    }
    async getNotificationStats(req) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'get-notification-stats' }, { userId: req.user.id }));
    }
    async sendNotification(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'send-notification' }, body));
    }
    async sendEmail(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'send-email' }, body));
    }
    async sendSMS(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'send-sms' }, body));
    }
    async sendPushNotification(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'send-push' }, body));
    }
    async sendBulkNotifications(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'send-bulk-notifications' }, body));
    }
    async getAllNotifications(req) {
        return (0, rxjs_1.firstValueFrom)(this.notificationClient.send({ cmd: 'get-all-notifications' }, {}));
    }
    async createPayment(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'create-payment' }, { ...body, userId: req.user.id }));
    }
    async processPayment(req, paymentId, body) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'process-payment' }, { paymentId, ...body }));
    }
    async getPaymentById(req, paymentId) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'get-payment-by-id' }, { paymentId }));
    }
    async getPaymentByOrderId(req, orderId) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'get-payment-by-order-id' }, { orderId }));
    }
    async getUserPayments(req) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'get-user-payments' }, { userId: req.user.id }));
    }
    async refundPayment(req, paymentId, body) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'refund-payment' }, { paymentId, ...body }));
    }
    async cancelPayment(req, paymentId) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'cancel-payment' }, { paymentId }));
    }
    async getPaymentStats(req) {
        const isAdmin = req.user?.roles?.includes('admin');
        const payload = isAdmin ? {} : { userId: req.user.id };
        try {
            const stats = await (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'get-payment-stats' }, payload));
            return stats;
        }
        catch (error) {
            throw error;
        }
    }
    async getPaymentsByStatus(req, status) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'get-payments-by-status' }, { status }));
    }
    async getPaymentsByDateRange(req, startDate, endDate) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'get-payments-by-date-range' }, {
            startDate: new Date(startDate),
            endDate: new Date(endDate)
        }));
    }
    async updatePaymentStatus(req, paymentId, body) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'update-payment-status' }, { paymentId, ...body }));
    }
    async getPaymentMethods() {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'get-payment-methods' }, {}));
    }
    async getPaymentProviders() {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'get-payment-providers' }, {}));
    }
    async validatePaymentMethod(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'validate-payment-method' }, body));
    }
    async getAllPayments(req) {
        return (0, rxjs_1.firstValueFrom)(this.paymentClient.send({ cmd: 'get-all-payments' }, {}));
    }
    async getProfile(req) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id }));
        }
        catch (error) {
            let msg = '';
            if (error?.message)
                msg = error.message;
            else if (error?.response?.message)
                msg = error.response.message;
            else if (typeof error === 'string')
                msg = error;
            else
                msg = JSON.stringify(error);
            if ((typeof msg === 'string' && msg.includes('Profile not found')) ||
                (error.status === 'error' && (error.message === 'Profile not found' || error.message === 'Internal server error'))) {
                throw new common_1.NotFoundException('Profile not found');
            }
            if (Array.isArray(msg) && msg.some((m) => m.includes('Profile not found'))) {
                throw new common_1.NotFoundException('Profile not found');
            }
            throw error;
        }
    }
    async getProfileWithAddresses(req) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-profile-with-addresses' }, { userId: req.user.id }));
    }
    async createProfile(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'create-profile' }, { ...body, userId: req.user.id }));
    }
    async updateProfile(req, body) {
        try {
            try {
                await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id }));
            }
            catch (error) {
                if (error.message?.includes('Profile not found')) {
                    await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'create-profile' }, {
                        userId: req.user.id,
                        email: req.user.email || null,
                        ...body
                    }));
                    return await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id }));
                }
                else {
                    throw error;
                }
            }
            return await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'update-profile' }, { userId: req.user.id, dto: body }));
        }
        catch (error) {
            throw error;
        }
    }
    async deleteProfile(req) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'delete-profile' }, { userId: req.user.id }));
    }
    async getAddressesByProfile(req) {
        try {
            const profile = await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id }));
            return await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-addresses-by-profile' }, { profileId: profile.id }));
        }
        catch (error) {
            if (error.message?.includes('Profile not found')) {
                return [];
            }
            throw error;
        }
    }
    async getAddress(req, addressId) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-address' }, { addressId }));
    }
    async getDefaultAddress(req) {
        const profile = await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id }));
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-default-address' }, { profileId: profile.id }));
    }
    async createAddress(req, body) {
        try {
            let profile;
            try {
                profile = await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id }));
            }
            catch (error) {
                if (error.message?.includes('Profile not found')) {
                    profile = await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'create-profile' }, {
                        userId: req.user.id,
                        email: req.user.email || null
                    }));
                }
                else {
                    throw error;
                }
            }
            return await (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'create-address' }, {
                ...body,
                profileId: profile.id
            }));
        }
        catch (error) {
            throw error;
        }
    }
    async updateAddress(req, addressId, body) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'update-address' }, { addressId, dto: body }));
    }
    async deleteAddress(req, addressId) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'delete-address' }, { addressId }));
    }
    async setDefaultAddress(req, addressId) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'set-default-address' }, { addressId }));
    }
    async validateProfileExists(req) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'validate-profile-exists' }, { userId: req.user.id }));
    }
    async validateAddressBelongsToUser(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'validate-address-belongs-to-user' }, { addressId: body.addressId, userId: req.user.id }));
    }
    async searchProfiles(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'search-profiles' }, body));
    }
    async getProfilesByUserIds(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-profiles-by-user-ids' }, body));
    }
    async getProfileStats(req) {
        return (0, rxjs_1.firstValueFrom)(this.profileClient.send({ cmd: 'get-profile-stats' }, {}));
    }
    async getProductReviews(productId, page = '1', limit = '20') {
        return (0, rxjs_1.firstValueFrom)(this.reviewClient.send({ cmd: 'get-product-reviews' }, { productId, page: parseInt(page, 10), limit: parseInt(limit, 10) }));
    }
    async getUserReviews(req) {
        return (0, rxjs_1.firstValueFrom)(this.reviewClient.send({ cmd: 'get-user-reviews' }, { userId: req.user.id }));
    }
    async createReview(req, body) {
        return (0, rxjs_1.firstValueFrom)(this.reviewClient.send({ cmd: 'create-review' }, { ...body, userId: req.user.id }));
    }
    async hasUserReviewed(req, productId) {
        return (0, rxjs_1.firstValueFrom)(this.reviewClient.send({ cmd: 'has-user-reviewed' }, { userId: req.user.id, productId }));
    }
    async hardDeleteReview(reviewId) {
        return (0, rxjs_1.firstValueFrom)(this.reviewClient.send({ cmd: 'hard-delete-review' }, { reviewId }));
    }
    async getAllReviews() {
        return (0, rxjs_1.firstValueFrom)(this.reviewClient.send({ cmd: 'get-all-reviews' }, {}));
    }
    async uploadProductImages(files, body) {
        const filesBase64 = files.map(file => ({
            ...file,
            buffer: file.buffer.toString('base64'),
        }));
        return (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'upload-product-images' }, {
            files: filesBase64,
            dto: { productId: body.productId }
        }));
    }
    async getProductImages(productId) {
        return (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'get-product-images' }, { productId }));
    }
    async getImage(imageId) {
        return (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'get-image' }, { imageId }));
    }
    async deleteImage(imageId) {
        return (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'delete-image' }, { imageId }));
    }
    async setPrimaryImage(imageId) {
        return (0, rxjs_1.firstValueFrom)(this.imageClient.send({ cmd: 'set-primary-image' }, { imageId }));
    }
    async getPurchasedProducts(req) {
        return (0, rxjs_1.firstValueFrom)(this.orderClient.send('get-user-purchased-products', { userId: req.user.id }));
    }
};
exports.ApiGatewayController = ApiGatewayController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getApiGateway", null);
__decorate([
    (0, common_1.Post)('auth/register'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('auth/login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('auth/logout'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "logout", null);
__decorate([
    (0, common_1.Delete)('auth/users/:userId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "softDeleteUser", null);
__decorate([
    (0, common_1.Post)('auth/users/:userId/restore'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "restoreUser", null);
__decorate([
    (0, common_1.Post)('auth/refresh-token'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "refreshToken", null);
__decorate([
    (0, common_1.Post)('auth/revoke-token'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "revokeToken", null);
__decorate([
    (0, common_1.Get)('auth/user-by-email'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getUserByEmail", null);
__decorate([
    (0, common_1.Get)('auth/user-by-id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getUserById", null);
__decorate([
    (0, common_1.Put)('auth/user'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateUser", null);
__decorate([
    (0, common_1.Put)('auth/change-password'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "changePassword", null);
__decorate([
    (0, common_1.Post)('auth/role'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createRole", null);
__decorate([
    (0, common_1.Delete)('auth/roles/:roleId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('roleId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "deleteRole", null);
__decorate([
    (0, common_1.Post)('auth/assign-role'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "assignRole", null);
__decorate([
    (0, common_1.Delete)('auth/assign-role'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "unassignRole", null);
__decorate([
    (0, common_1.Get)('auth/roles'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "listRoles", null);
__decorate([
    (0, common_1.Get)('auth/users/special'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "listUsersWithSpecialRoles", null);
__decorate([
    (0, common_1.Get)('auth/users/deleted'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "listSoftDeletedUsers", null);
__decorate([
    (0, common_1.Get)('auth/users/count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getUserCount", null);
__decorate([
    (0, common_1.Get)('cart'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getCart", null);
__decorate([
    (0, common_1.Get)('cart/enriched'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getEnrichedCart", null);
__decorate([
    (0, common_1.Post)('cart/add'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "addToCart", null);
__decorate([
    (0, common_1.Put)('cart/update/:itemId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('itemId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateCartItem", null);
__decorate([
    (0, common_1.Delete)('cart/remove/:itemId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('itemId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "removeFromCart", null);
__decorate([
    (0, common_1.Delete)('cart/clear'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "clearCart", null);
__decorate([
    (0, common_1.Get)('cart/items/:itemId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('itemId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getCartItem", null);
__decorate([
    (0, common_1.Get)('cart/summary'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getCartSummary", null);
__decorate([
    (0, common_1.Post)('cart/validate'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "validateCart", null);
__decorate([
    (0, common_1.Post)('cart/merge'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "mergeCarts", null);
__decorate([
    (0, common_1.Post)('cart/validate-discount'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "validateDiscountCode", null);
__decorate([
    (0, common_1.Get)('cart/discount-preview'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('discountCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getCartWithDiscountPreview", null);
__decorate([
    (0, common_1.Post)('cart/cleanup-expired'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "cleanupExpiredCarts", null);
__decorate([
    (0, common_1.Get)('catalog/products'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProducts", null);
__decorate([
    (0, common_1.Get)('catalog/products/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProduct", null);
__decorate([
    (0, common_1.Get)('catalog/products/:productId/with-variants'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProductWithVariants", null);
__decorate([
    (0, common_1.Get)('catalog/products/:productId/image'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProductImage", null);
__decorate([
    (0, common_1.Post)('catalog/products'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createProduct", null);
__decorate([
    (0, common_1.Put)('catalog/products/:productId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('productId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateProduct", null);
__decorate([
    (0, common_1.Delete)('catalog/products/:productId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "deleteProduct", null);
__decorate([
    (0, common_1.Get)('catalog/categories'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getCategories", null);
__decorate([
    (0, common_1.Get)('catalog/categories/:categoryId'),
    __param(0, (0, common_1.Param)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getCategory", null);
__decorate([
    (0, common_1.Post)('catalog/categories'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Put)('catalog/categories/:categoryId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('categoryId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Delete)('catalog/categories/:categoryId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "deleteCategory", null);
__decorate([
    (0, common_1.Get)('catalog/subcategories'),
    __param(0, (0, common_1.Query)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getSubcategories", null);
__decorate([
    (0, common_1.Get)('catalog/subcategories/:subcategoryId'),
    __param(0, (0, common_1.Param)('subcategoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getSubcategory", null);
__decorate([
    (0, common_1.Post)('catalog/subcategories'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createSubcategory", null);
__decorate([
    (0, common_1.Put)('catalog/subcategories/:subcategoryId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('subcategoryId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateSubcategory", null);
__decorate([
    (0, common_1.Delete)('catalog/subcategories/:subcategoryId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('subcategoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "deleteSubcategory", null);
__decorate([
    (0, common_1.Get)('catalog/variants/:variantId'),
    __param(0, (0, common_1.Param)('variantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProductVariant", null);
__decorate([
    (0, common_1.Get)('catalog/variants/:variantId/image'),
    __param(0, (0, common_1.Param)('variantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProductVariantImage", null);
__decorate([
    (0, common_1.Get)('catalog/variants/:variantId/attributes'),
    __param(0, (0, common_1.Param)('variantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getVariantAttributes", null);
__decorate([
    (0, common_1.Get)('catalog/products/:productId/variants'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "listProductVariants", null);
__decorate([
    (0, common_1.Post)('catalog/variants'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createProductVariant", null);
__decorate([
    (0, common_1.Put)('catalog/variants'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateProductVariant", null);
__decorate([
    (0, common_1.Delete)('catalog/variants/:variantId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('variantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "deleteProductVariant", null);
__decorate([
    (0, common_1.Get)('catalog/attributes'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "listAttributes", null);
__decorate([
    (0, common_1.Get)('catalog/attributes/:attributeId/values'),
    __param(0, (0, common_1.Param)('attributeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "listAttributeValues", null);
__decorate([
    (0, common_1.Post)('catalog/attributes'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createAttribute", null);
__decorate([
    (0, common_1.Post)('catalog/attribute-values'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createAttributeValue", null);
__decorate([
    (0, common_1.Post)('catalog/variants/assign-attribute'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "assignAttributeToVariant", null);
__decorate([
    (0, common_1.Get)('catalog/search'),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "searchProducts", null);
__decorate([
    (0, common_1.Get)('discounts'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "listDiscounts", null);
__decorate([
    (0, common_1.Get)('discounts/active'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getActiveDiscounts", null);
__decorate([
    (0, common_1.Get)('discounts/expired'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getExpiredDiscounts", null);
__decorate([
    (0, common_1.Get)('discounts/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getDiscount", null);
__decorate([
    (0, common_1.Get)('discounts/code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getDiscountByCode", null);
__decorate([
    (0, common_1.Get)('discounts/:id/stats'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getDiscountStats", null);
__decorate([
    (0, common_1.Get)('discounts/user/:userId/usage'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getUserDiscountUsage", null);
__decorate([
    (0, common_1.Post)('discounts/validate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "validateDiscount", null);
__decorate([
    (0, common_1.Post)('discounts/:id/apply'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "applyDiscount", null);
__decorate([
    (0, common_1.Post)('discounts'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createDiscount", null);
__decorate([
    (0, common_1.Put)('discounts/:id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateDiscount", null);
__decorate([
    (0, common_1.Delete)('discounts/:id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "deleteDiscount", null);
__decorate([
    (0, common_1.Post)('orders'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createOrder", null);
__decorate([
    (0, common_1.Get)('orders'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('status')),
    __param(4, (0, common_1.Query)('startDate')),
    __param(5, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "listOrders", null);
__decorate([
    (0, common_1.Get)('orders/:orderId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getOrder", null);
__decorate([
    (0, common_1.Get)('orders/:orderId/enriched'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getEnrichedOrder", null);
__decorate([
    (0, common_1.Put)('orders/:orderId/status'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateOrderStatus", null);
__decorate([
    (0, common_1.Post)('orders/:orderId/pay'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "payOrder", null);
__decorate([
    (0, common_1.Post)('orders/:orderId/refund'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "refundOrder", null);
__decorate([
    (0, common_1.Get)('wishlist'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getUserWishlist", null);
__decorate([
    (0, common_1.Post)('wishlist'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "addToWishlist", null);
__decorate([
    (0, common_1.Delete)('wishlist/items/:itemId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('itemId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "removeFromWishlist", null);
__decorate([
    (0, common_1.Get)('wishlist/items'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getWishlistItems", null);
__decorate([
    (0, common_1.Delete)('wishlist/clear'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "clearWishlist", null);
__decorate([
    (0, common_1.Get)('wishlist/check/:productId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('productId')),
    __param(2, (0, common_1.Query)('variantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "isInWishlist", null);
__decorate([
    (0, common_1.Get)('wishlist/stats'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getWishlistStats", null);
__decorate([
    (0, common_1.Get)('notifications'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getUserNotifications", null);
__decorate([
    (0, common_1.Get)('notifications/:notificationId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('notificationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getNotificationById", null);
__decorate([
    (0, common_1.Put)('notifications/:notificationId/read'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('notificationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "markNotificationAsRead", null);
__decorate([
    (0, common_1.Get)('notifications/unread/count'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getUnreadCount", null);
__decorate([
    (0, common_1.Get)('notifications/stats'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getNotificationStats", null);
__decorate([
    (0, common_1.Post)('notifications/send'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "sendNotification", null);
__decorate([
    (0, common_1.Post)('notifications/send-email'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "sendEmail", null);
__decorate([
    (0, common_1.Post)('notifications/send-sms'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "sendSMS", null);
__decorate([
    (0, common_1.Post)('notifications/send-push'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "sendPushNotification", null);
__decorate([
    (0, common_1.Post)('notifications/send-bulk'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "sendBulkNotifications", null);
__decorate([
    (0, common_1.Get)('notifications/all'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getAllNotifications", null);
__decorate([
    (0, common_1.Post)('payments'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createPayment", null);
__decorate([
    (0, common_1.Post)('payments/:paymentId/process'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('paymentId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "processPayment", null);
__decorate([
    (0, common_1.Get)('payments/:paymentId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('paymentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getPaymentById", null);
__decorate([
    (0, common_1.Get)('payments/order/:orderId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getPaymentByOrderId", null);
__decorate([
    (0, common_1.Get)('payments/user'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getUserPayments", null);
__decorate([
    (0, common_1.Post)('payments/:paymentId/refund'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('paymentId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "refundPayment", null);
__decorate([
    (0, common_1.Post)('payments/:paymentId/cancel'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('paymentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "cancelPayment", null);
__decorate([
    (0, common_1.Get)('payments/stats'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getPaymentStats", null);
__decorate([
    (0, common_1.Get)('payments/status/:status'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getPaymentsByStatus", null);
__decorate([
    (0, common_1.Get)('payments/date-range'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getPaymentsByDateRange", null);
__decorate([
    (0, common_1.Put)('payments/:paymentId/status'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('paymentId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updatePaymentStatus", null);
__decorate([
    (0, common_1.Get)('payments/methods'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getPaymentMethods", null);
__decorate([
    (0, common_1.Get)('payments/providers'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getPaymentProviders", null);
__decorate([
    (0, common_1.Post)('payments/validate-method'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "validatePaymentMethod", null);
__decorate([
    (0, common_1.Get)('payments/all'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getAllPayments", null);
__decorate([
    (0, common_1.Get)('profile'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Get)('profile/with-addresses'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProfileWithAddresses", null);
__decorate([
    (0, common_1.Post)('profile'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createProfile", null);
__decorate([
    (0, common_1.Put)('profile'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Delete)('profile'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "deleteProfile", null);
__decorate([
    (0, common_1.Get)('profile/addresses'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getAddressesByProfile", null);
__decorate([
    (0, common_1.Get)('profile/addresses/:addressId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('addressId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getAddress", null);
__decorate([
    (0, common_1.Get)('profile/addresses/default'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getDefaultAddress", null);
__decorate([
    (0, common_1.Post)('profile/addresses'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createAddress", null);
__decorate([
    (0, common_1.Put)('profile/addresses/:addressId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('addressId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "updateAddress", null);
__decorate([
    (0, common_1.Delete)('profile/addresses/:addressId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('addressId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "deleteAddress", null);
__decorate([
    (0, common_1.Put)('profile/addresses/:addressId/default'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('addressId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "setDefaultAddress", null);
__decorate([
    (0, common_1.Post)('profile/validate-exists'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "validateProfileExists", null);
__decorate([
    (0, common_1.Post)('profile/validate-address'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "validateAddressBelongsToUser", null);
__decorate([
    (0, common_1.Post)('profile/search'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "searchProfiles", null);
__decorate([
    (0, common_1.Post)('profile/bulk'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProfilesByUserIds", null);
__decorate([
    (0, common_1.Get)('profile/stats'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProfileStats", null);
__decorate([
    (0, common_1.Get)('reviews/product/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProductReviews", null);
__decorate([
    (0, common_1.Get)('reviews/user'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getUserReviews", null);
__decorate([
    (0, common_1.Post)('reviews'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "createReview", null);
__decorate([
    (0, common_1.Get)('reviews/check/:productId'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "hasUserReviewed", null);
__decorate([
    (0, common_1.Delete)('admin/reviews/:reviewId/hard'),
    __param(0, (0, common_1.Param)('reviewId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "hardDeleteReview", null);
__decorate([
    (0, common_1.Get)('admin/reviews'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getAllReviews", null);
__decorate([
    (0, common_1.Post)('images/upload-product'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('files')),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "uploadProductImages", null);
__decorate([
    (0, common_1.Get)('images/product/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getProductImages", null);
__decorate([
    (0, common_1.Get)('images/:imageId'),
    __param(0, (0, common_1.Param)('imageId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getImage", null);
__decorate([
    (0, common_1.Delete)('images/:imageId'),
    __param(0, (0, common_1.Param)('imageId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "deleteImage", null);
__decorate([
    (0, common_1.Post)('images/:imageId/set-primary'),
    __param(0, (0, common_1.Param)('imageId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "setPrimaryImage", null);
__decorate([
    (0, common_1.Get)('purchased-products'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiGatewayController.prototype, "getPurchasedProducts", null);
exports.ApiGatewayController = ApiGatewayController = __decorate([
    (0, common_1.Controller)(),
    __param(0, (0, common_1.Inject)('AUTH_SERVICE')),
    __param(1, (0, common_1.Inject)('CART_SERVICE')),
    __param(2, (0, common_1.Inject)('CATALOG_SERVICE')),
    __param(3, (0, common_1.Inject)('ORDER_SERVICE')),
    __param(4, (0, common_1.Inject)('DISCOUNT_SERVICE')),
    __param(5, (0, common_1.Inject)('IMAGE_SERVICE')),
    __param(6, (0, common_1.Inject)('PAYMENT_SERVICE')),
    __param(7, (0, common_1.Inject)('WISHLIST_SERVICE')),
    __param(8, (0, common_1.Inject)('NOTIFICATION_SERVICE')),
    __param(9, (0, common_1.Inject)('PROFILE_SERVICE')),
    __param(10, (0, common_1.Inject)('REVIEW_SERVICE')),
    __metadata("design:paramtypes", [microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy])
], ApiGatewayController);
//# sourceMappingURL=api-gateway.controller.js.map