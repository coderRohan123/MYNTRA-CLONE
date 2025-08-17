import { ClientProxy } from '@nestjs/microservices';
export declare class ApiGatewayController {
    private readonly authClient;
    private readonly cartClient;
    private readonly catalogClient;
    private readonly orderClient;
    private readonly discountClient;
    private readonly imageClient;
    private readonly paymentClient;
    private readonly wishlistClient;
    private readonly notificationClient;
    private readonly profileClient;
    private readonly reviewClient;
    constructor(authClient: ClientProxy, cartClient: ClientProxy, catalogClient: ClientProxy, orderClient: ClientProxy, discountClient: ClientProxy, imageClient: ClientProxy, paymentClient: ClientProxy, wishlistClient: ClientProxy, notificationClient: ClientProxy, profileClient: ClientProxy, reviewClient: ClientProxy);
    getApiGateway(): Promise<{
        message: string;
    }>;
    register(registerData: any): Promise<any>;
    login(loginData: any): Promise<any>;
    logout(req: any): Promise<any>;
    softDeleteUser(req: any, userId: string): Promise<any>;
    restoreUser(req: any, userId: string): Promise<any>;
    refreshToken(refreshData: any): Promise<any>;
    revokeToken(req: any, revokeData: any): Promise<any>;
    getUserByEmail(req: any, email: string): Promise<any>;
    getUserById(req: any, userId: string): Promise<any>;
    updateUser(req: any, updateData: any): Promise<any>;
    changePassword(req: any, passwordData: any): Promise<any>;
    createRole(req: any, roleData: any): Promise<any>;
    deleteRole(req: any, roleId: string): Promise<any>;
    assignRole(req: any, assignData: any): Promise<any>;
    unassignRole(req: any, unassignData: {
        userId: string;
        roleId: string;
    }): Promise<any>;
    listRoles(req: any): Promise<any>;
    listUsersWithSpecialRoles(req: any): Promise<any>;
    listSoftDeletedUsers(req: any): Promise<any>;
    getUserCount(): Promise<any>;
    getCart(req: any): Promise<any>;
    getEnrichedCart(req: any): Promise<any>;
    addToCart(req: any, body: {
        productId: string;
        variantId: string;
        quantity: number;
    }): Promise<any>;
    updateCartItem(req: any, itemId: string, body: {
        quantity: number;
    }): Promise<any>;
    removeFromCart(req: any, itemId: string): Promise<any>;
    clearCart(req: any): Promise<any>;
    getCartItem(req: any, itemId: string): Promise<any>;
    getCartSummary(req: any): Promise<any>;
    validateCart(req: any): Promise<any>;
    mergeCarts(req: any, body: {
        guestCartItems: any[];
    }): Promise<any>;
    validateDiscountCode(req: any, body: {
        discountCode: string;
    }): Promise<any>;
    getCartWithDiscountPreview(req: any, discountCode?: string): Promise<any>;
    cleanupExpiredCarts(req: any): Promise<any>;
    getProducts(query: any): Promise<any>;
    getProduct(productId: string): Promise<any>;
    getProductWithVariants(productId: string): Promise<any>;
    getProductImage(productId: string): Promise<any>;
    createProduct(req: any, body: any): Promise<any>;
    updateProduct(req: any, productId: string, body: any): Promise<any>;
    deleteProduct(req: any, productId: string): Promise<any>;
    getCategories(): Promise<any>;
    getCategory(categoryId: string): Promise<any>;
    createCategory(req: any, body: any): Promise<any>;
    updateCategory(req: any, categoryId: string, body: any): Promise<any>;
    deleteCategory(req: any, categoryId: string): Promise<any>;
    getSubcategories(categoryId?: string): Promise<any>;
    getSubcategory(subcategoryId: string): Promise<any>;
    createSubcategory(req: any, body: any): Promise<any>;
    updateSubcategory(req: any, subcategoryId: string, body: any): Promise<any>;
    deleteSubcategory(req: any, subcategoryId: string): Promise<any>;
    getProductVariant(variantId: string): Promise<any>;
    getProductVariantImage(variantId: string): Promise<any>;
    getVariantAttributes(variantId: string): Promise<any>;
    listProductVariants(productId: string): Promise<any>;
    createProductVariant(req: any, body: any): Promise<any>;
    updateProductVariant(req: any, body: any): Promise<any>;
    deleteProductVariant(req: any, variantId: string): Promise<any>;
    listAttributes(): Promise<any>;
    listAttributeValues(attributeId: string): Promise<any>;
    createAttribute(req: any, body: any): Promise<any>;
    createAttributeValue(req: any, body: any): Promise<any>;
    assignAttributeToVariant(req: any, body: any): Promise<any>;
    searchProducts(query: string): Promise<any>;
    listDiscounts(): Promise<any>;
    getActiveDiscounts(): Promise<any>;
    getExpiredDiscounts(): Promise<any>;
    getDiscount(id: string): Promise<any>;
    getDiscountByCode(code: string): Promise<any>;
    getDiscountStats(id: string): Promise<any>;
    getUserDiscountUsage(userId: string): Promise<any>;
    validateDiscount(body: {
        code: string;
        userId: string;
        cartTotal: number;
    }): Promise<any>;
    applyDiscount(req: any, id: string): Promise<any>;
    createDiscount(req: any, body: any): Promise<any>;
    updateDiscount(req: any, id: string, body: any): Promise<any>;
    deleteDiscount(req: any, id: string): Promise<any>;
    createOrder(req: any, body: any): Promise<any>;
    listOrders(req: any, page?: number, limit?: number, status?: string, startDate?: string, endDate?: string): Promise<any>;
    getOrder(req: any, orderId: string): Promise<any>;
    getEnrichedOrder(req: any, orderId: string): Promise<any>;
    updateOrderStatus(req: any, orderId: string, body: {
        status: string;
    }): Promise<any>;
    payOrder(req: any, orderId: string, body: {
        paymentMethod: string;
        paymentDetails: any;
    }): Promise<any>;
    refundOrder(req: any, orderId: string, body: {
        reason: string;
        amount?: number;
    }): Promise<any>;
    getUserWishlist(req: any): Promise<any>;
    addToWishlist(req: any, body: {
        productId: string;
        variantId?: string;
    }): Promise<any>;
    removeFromWishlist(req: any, itemId: string): Promise<any>;
    getWishlistItems(req: any): Promise<any>;
    clearWishlist(req: any): Promise<any>;
    isInWishlist(req: any, productId: string, variantId?: string): Promise<any>;
    getWishlistStats(req: any): Promise<any>;
    getUserNotifications(req: any): Promise<any>;
    getNotificationById(req: any, notificationId: string): Promise<any>;
    markNotificationAsRead(req: any, notificationId: string): Promise<any>;
    getUnreadCount(req: any): Promise<any>;
    getNotificationStats(req: any): Promise<any>;
    sendNotification(req: any, body: {
        userId: string;
        eventType: string;
        title?: string;
        message: string;
        data?: any;
        channels?: ('email' | 'sms' | 'push')[];
    }): Promise<any>;
    sendEmail(req: any, body: {
        to: string;
        subject: string;
        body: string;
    }): Promise<any>;
    sendSMS(req: any, body: {
        to: string;
        message: string;
    }): Promise<any>;
    sendPushNotification(req: any, body: {
        userId: string;
        title: string;
        body: string;
        data?: any;
    }): Promise<any>;
    sendBulkNotifications(req: any, body: {
        userIds: string[];
        eventType: string;
        title?: string;
        message: string;
        data?: any;
        channels?: ('email' | 'sms' | 'push')[];
    }): Promise<any>;
    getAllNotifications(req: any): Promise<any>;
    createPayment(req: any, body: {
        orderId: string;
        amount: number;
        currency: string;
        paymentMethod: string;
        paymentProvider: string;
        billingAddress?: any;
        shippingAddress?: any;
        description?: string;
        metadata?: any;
    }): Promise<any>;
    processPayment(req: any, paymentId: string, body: {
        paymentIntentId?: string;
        transactionId?: string;
        paymentDetails?: any;
    }): Promise<any>;
    getPaymentById(req: any, paymentId: string): Promise<any>;
    getPaymentByOrderId(req: any, orderId: string): Promise<any>;
    getUserPayments(req: any): Promise<any>;
    refundPayment(req: any, paymentId: string, body: {
        amount?: number;
        reason?: string;
        metadata?: any;
    }): Promise<any>;
    cancelPayment(req: any, paymentId: string): Promise<any>;
    getPaymentStats(req: any): Promise<any>;
    getPaymentsByStatus(req: any, status: string): Promise<any>;
    getPaymentsByDateRange(req: any, startDate: string, endDate: string): Promise<any>;
    updatePaymentStatus(req: any, paymentId: string, body: {
        status: string;
        reason?: string;
    }): Promise<any>;
    getPaymentMethods(): Promise<any>;
    getPaymentProviders(): Promise<any>;
    validatePaymentMethod(req: any, body: {
        method: string;
        amount: number;
    }): Promise<any>;
    getAllPayments(req: any): Promise<any>;
    getProfile(req: any): Promise<any>;
    getProfileWithAddresses(req: any): Promise<any>;
    createProfile(req: any, body: any): Promise<any>;
    updateProfile(req: any, body: any): Promise<any>;
    deleteProfile(req: any): Promise<any>;
    getAddressesByProfile(req: any): Promise<any>;
    getAddress(req: any, addressId: string): Promise<any>;
    getDefaultAddress(req: any): Promise<any>;
    createAddress(req: any, body: any): Promise<any>;
    updateAddress(req: any, addressId: string, body: any): Promise<any>;
    deleteAddress(req: any, addressId: string): Promise<any>;
    setDefaultAddress(req: any, addressId: string): Promise<any>;
    validateProfileExists(req: any): Promise<any>;
    validateAddressBelongsToUser(req: any, body: {
        addressId: string;
    }): Promise<any>;
    searchProfiles(req: any, body: {
        query: string;
    }): Promise<any>;
    getProfilesByUserIds(req: any, body: {
        userIds: string[];
    }): Promise<any>;
    getProfileStats(req: any): Promise<any>;
    getProductReviews(productId: string, page?: string, limit?: string): Promise<any>;
    getUserReviews(req: any): Promise<any>;
    createReview(req: any, body: {
        productId: string;
        rating: number;
        comment?: string;
    }): Promise<any>;
    hasUserReviewed(req: any, productId: string): Promise<any>;
    hardDeleteReview(reviewId: string): Promise<any>;
    getAllReviews(): Promise<any>;
    uploadProductImages(files: Express.Multer.File[], body: {
        productId: string;
    }): Promise<any>;
    getProductImages(productId: string): Promise<any>;
    getImage(imageId: string): Promise<any>;
    deleteImage(imageId: string): Promise<any>;
    setPrimaryImage(imageId: string): Promise<any>;
    getPurchasedProducts(req: any): Promise<any>;
}
