import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Req, Inject, UploadedFile, UploadedFiles, NotFoundException, UseInterceptors, UnauthorizedException, ConflictException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthGuard } from './auth.guard';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { RegisterUserDto, LoginUserDto, RevokeTokenDto, RefreshTokenDto, UpdateUserDto, ChangePasswordDto, CreateRoleDto, AssignRoleDto } from './dto/auth.dto';

@Controller()
export class ApiGatewayController {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authClient: ClientProxy,
    @Inject('CART_SERVICE') private readonly cartClient: ClientProxy,
    @Inject('CATALOG_SERVICE') private readonly catalogClient: ClientProxy,
    @Inject('ORDER_SERVICE') private readonly orderClient: ClientProxy,
    @Inject('DISCOUNT_SERVICE') private readonly discountClient: ClientProxy,
    @Inject('IMAGE_SERVICE') private readonly imageClient: ClientProxy,
    @Inject('PAYMENT_SERVICE') private readonly paymentClient: ClientProxy,
    @Inject('WISHLIST_SERVICE') private readonly wishlistClient: ClientProxy,
    @Inject('NOTIFICATION_SERVICE') private readonly notificationClient: ClientProxy,
    @Inject('PROFILE_SERVICE') private readonly profileClient: ClientProxy,
    @Inject('REVIEW_SERVICE') private readonly reviewClient: ClientProxy,
  ) {}

  @Get()
  async getApiGateway() {
    return { message: 'API Gateway is running' };
  }

  // Auth endpoints
  @Post('auth/register')
  async register(@Body() registerData: any) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'register' }, registerData)
    );
  }

  @Post('auth/login')
  async login(@Body() loginData: any) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'login' }, loginData)
    );
  }

  @Post('auth/logout')
  @UseGuards(AuthGuard)
  async logout(@Req() req) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'revoke-token' }, { refreshToken: req.body.refreshToken })
    );
  }

  @Delete('auth/users/:userId')
  @UseGuards(AuthGuard)
  async softDeleteUser(@Req() req, @Param('userId') userId: string) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'soft-delete-user' }, { userId })
    );
  }

  @Post('auth/users/:userId/restore')
  @UseGuards(AuthGuard)
  async restoreUser(@Req() req, @Param('userId') userId: string) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'restore-user' }, { userId })
    );
  }

  @Post('auth/refresh-token')
  async refreshToken(@Body() refreshData: any) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'refresh-token' }, refreshData)
    );
  }

  @Post('auth/revoke-token')
  @UseGuards(AuthGuard)
  async revokeToken(@Req() req, @Body() revokeData: any) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'revoke-token' }, revokeData)
    );
  }

  @Get('auth/user-by-email')
  @UseGuards(AuthGuard)
  async getUserByEmail(@Req() req, @Query('email') email: string) {
    const user = await firstValueFrom(
      this.authClient.send({ cmd: 'get-user-by-email' }, { email })
    );
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  @Get('auth/user-by-id')
  @UseGuards(AuthGuard)
  async getUserById(@Req() req, @Query('userId') userId: string) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'get-user-by-id' }, { userId })
    );
  }

  @Put('auth/user')
  @UseGuards(AuthGuard)
  async updateUser(@Req() req, @Body() updateData: any) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'update-user' }, { ...updateData, userId: req.user.id })
    );
  }

  @Put('auth/change-password')
  @UseGuards(AuthGuard)
  async changePassword(@Req() req, @Body() passwordData: any) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'change-password' }, { ...passwordData, userId: req.user.id })
    );
  }

  @Post('auth/role')
  @UseGuards(AuthGuard)
  async createRole(@Req() req, @Body() roleData: any) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'create-role' }, roleData)
    );
  }

  @Delete('auth/roles/:roleId')
  @UseGuards(AuthGuard)
  async deleteRole(@Req() req, @Param('roleId') roleId: string) {
    if (!req.user.roles.includes('admin')) {
      throw new UnauthorizedException('Admin access required');
    }
    return firstValueFrom(
      this.authClient.send({ cmd: 'delete-role' }, { roleId })
    );
  }

  @Post('auth/assign-role')
  @UseGuards(AuthGuard)
  async assignRole(@Req() req, @Body() assignData: any) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'assign-role' }, assignData)
    );
  }

  @Delete('auth/assign-role')
  @UseGuards(AuthGuard)
  async unassignRole(@Req() req, @Body() unassignData: { userId: string, roleId: string }) {
    if (!req.user.roles.includes('admin')) {
      throw new UnauthorizedException('Admin access required');
    }
    return firstValueFrom(
      this.authClient.send({ cmd: 'unassign-role' }, unassignData)
    );
  }

  @Get('auth/roles')
  @UseGuards(AuthGuard)
  async listRoles(@Req() req) {
    return firstValueFrom(
      this.authClient.send({ cmd: 'list-roles' }, {})
    );
  }

  @Get('auth/users/special')
  @UseGuards(AuthGuard)
  async listUsersWithSpecialRoles(@Req() req) {
    // Check if user has admin role
    if (!req.user.roles.includes('admin')) {
      throw new UnauthorizedException('Admin access required');
    }
    
    return firstValueFrom(
      this.authClient.send({ cmd: 'list-users-with-special-roles' }, {})
    );
  }

  @Get('auth/users/deleted')
  @UseGuards(AuthGuard)
  async listSoftDeletedUsers(@Req() req) {
    if (!req.user.roles.includes('admin')) {
      throw new UnauthorizedException('Admin access required');
    }
    return firstValueFrom(
      this.authClient.send({ cmd: 'list-soft-deleted-users' }, {})
    );
  }

  @Get('auth/users/count')
  async getUserCount() {
    return await firstValueFrom(
      this.authClient.send({ cmd: 'get-users-count' }, {})
    );
  }

  // Cart endpoints
  @Get('cart')
  @UseGuards(AuthGuard)
  async getCart(@Req() req) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'get-cart' }, { userId: req.user.id })
    );
  }

  @Get('cart/enriched')
  @UseGuards(AuthGuard)
  async getEnrichedCart(@Req() req) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'get-enriched-cart' }, { userId: req.user.id })
    );
  }

  @Post('cart/add')
  @UseGuards(AuthGuard)
  async addToCart(@Req() req, @Body() body: { productId: string; variantId: string; quantity: number }) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'add-cart-item' }, { userId: req.user.id, dto: body })
    );
  }

  @Put('cart/update/:itemId')
  @UseGuards(AuthGuard)
  async updateCartItem(@Req() req, @Param('itemId') itemId: string, @Body() body: { quantity: number }) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'update-cart-item' }, { userId: req.user.id, cartItemId: itemId, dto: body })
    );
  }

  @Delete('cart/remove/:itemId')
  @UseGuards(AuthGuard)
  async removeFromCart(@Req() req, @Param('itemId') itemId: string) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'remove-cart-item' }, { userId: req.user.id, cartItemId: itemId })
    );
  }

  @Delete('cart/clear')
  @UseGuards(AuthGuard)
  async clearCart(@Req() req) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'clear-cart' }, { userId: req.user.id })
    );
  }

  @Get('cart/items/:itemId')
  @UseGuards(AuthGuard)
  async getCartItem(@Req() req, @Param('itemId') itemId: string) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'get-cart-item' }, { cartItemId: itemId })
    );
  }

  @Get('cart/summary')
  @UseGuards(AuthGuard)
  async getCartSummary(@Req() req) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'get-cart-summary' }, { userId: req.user.id })
    );
  }

  @Post('cart/validate')
  @UseGuards(AuthGuard)
  async validateCart(@Req() req) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'validate-cart' }, { userId: req.user.id })
    );
  }

  @Post('cart/merge')
  @UseGuards(AuthGuard)
  async mergeCarts(@Req() req, @Body() body: { guestCartItems: any[] }) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'merge-carts' }, { userId: req.user.id, guestCartItems: body.guestCartItems })
    );
  }

  @Post('cart/validate-discount')
  @UseGuards(AuthGuard)
  async validateDiscountCode(@Req() req, @Body() body: { discountCode: string }) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'validate-discount-code' }, { userId: req.user.id, discountCode: body.discountCode })
    );
  }

  @Get('cart/discount-preview')
  @UseGuards(AuthGuard)
  async getCartWithDiscountPreview(@Req() req, @Query('discountCode') discountCode?: string) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'get-cart-with-discount-preview' }, { userId: req.user.id, discountCode })
    );
  }

  @Post('cart/cleanup-expired')
  @UseGuards(AuthGuard)
  async cleanupExpiredCarts(@Req() req) {
    return firstValueFrom(
      this.cartClient.send({ cmd: 'cleanup-expired-carts' }, {})
    );
  }

  // Catalog endpoints
  @Get('catalog/products')
  async getProducts(@Query() query: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'list-products' }, query)
    );
  }

  @Get('catalog/products/:productId')
  async getProduct(@Param('productId') productId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'get-product' }, { productId })
    );
  }

  @Get('catalog/products/:productId/with-variants')
  async getProductWithVariants(@Param('productId') productId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'get-product-with-variants' }, { productId })
    );
  }

  @Get('catalog/products/:productId/image')
  async getProductImage(@Param('productId') productId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'get-product-image' }, { productId })
    );
  }

  @Post('catalog/products')
  @UseGuards(AuthGuard)
  async createProduct(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'create-product' }, { user: req.user, dto: body })
    );
  }

  @Put('catalog/products/:productId')
  @UseGuards(AuthGuard)
  async updateProduct(@Req() req, @Param('productId') productId: string, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'update-product' }, { user: req.user, productId, dto: body })
    );
  }

  @Delete('catalog/products/:productId')
  @UseGuards(AuthGuard)
  async deleteProduct(@Req() req, @Param('productId') productId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'delete-product' }, { user: req.user, productId })
    );
  }

  @Get('catalog/categories')
  async getCategories() {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'list-categories' }, {})
    );
  }

  @Get('catalog/categories/:categoryId')
  async getCategory(@Param('categoryId') categoryId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'get-category' }, { categoryId })
    );
  }

  @Post('catalog/categories')
  @UseGuards(AuthGuard)
  async createCategory(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'create-category' }, { user: req.user, dto: body })
    );
  }

  @Put('catalog/categories/:categoryId')
  @UseGuards(AuthGuard)
  async updateCategory(@Req() req, @Param('categoryId') categoryId: string, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'update-category' }, { user: req.user, categoryId, dto: body })
    );
  }

  @Delete('catalog/categories/:categoryId')
  @UseGuards(AuthGuard)
  async deleteCategory(@Req() req, @Param('categoryId') categoryId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'delete-category' }, { user: req.user, categoryId })
    );
  }

  @Get('catalog/subcategories')
  async getSubcategories(@Query('categoryId') categoryId?: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'list-subcategories' }, { categoryId })
    );
  }

  @Get('catalog/subcategories/:subcategoryId')
  async getSubcategory(@Param('subcategoryId') subcategoryId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'get-subcategory' }, { subcategoryId })
    );
  }

  @Post('catalog/subcategories')
  @UseGuards(AuthGuard)
  async createSubcategory(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'create-subcategory' }, { user: req.user, dto: body })
    );
  }

  @Put('catalog/subcategories/:subcategoryId')
  @UseGuards(AuthGuard)
  async updateSubcategory(@Req() req, @Param('subcategoryId') subcategoryId: string, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'update-subcategory' }, { user: req.user, subcategoryId, dto: body })
    );
  }

  @Delete('catalog/subcategories/:subcategoryId')
  @UseGuards(AuthGuard)
  async deleteSubcategory(@Req() req, @Param('subcategoryId') subcategoryId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'delete-subcategory' }, { user: req.user, subcategoryId })
    );
  }

  @Get('catalog/variants/:variantId')
  async getProductVariant(@Param('variantId') variantId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId })
    );
  }

  @Get('catalog/variants/:variantId/image')
  async getProductVariantImage(@Param('variantId') variantId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'get-product-variant-image' }, { variantId })
    );
  }

  @Get('catalog/variants/:variantId/attributes')
  async getVariantAttributes(@Param('variantId') variantId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'get-variant-attributes' }, { variantId })
    );
  }

  @Get('catalog/products/:productId/variants')
  async listProductVariants(@Param('productId') productId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'list-product-variants' }, { productId })
    );
  }

  @Post('catalog/variants')
  @UseGuards(AuthGuard)
  async createProductVariant(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'create-product-variant' }, { user: req.user, dto: body })
    );
  }

  @Put('catalog/variants')
  @UseGuards(AuthGuard)
  async updateProductVariant(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'update-product-variant' }, { user: req.user, dto: body })
    );
  }

  @Delete('catalog/variants/:variantId')
  @UseGuards(AuthGuard)
  async deleteProductVariant(@Req() req, @Param('variantId') variantId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'delete-product-variant' }, { user: req.user, variantId })
    );
  }

  @Get('catalog/attributes')
  async listAttributes() {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'list-attributes' }, {})
    );
  }

  @Get('catalog/attributes/:attributeId/values')
  async listAttributeValues(@Param('attributeId') attributeId: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'list-attribute-values' }, { attributeId })
    );
  }

  @Post('catalog/attributes')
  @UseGuards(AuthGuard)
  async createAttribute(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'create-attribute' }, { user: req.user, dto: body })
    );
  }

  @Post('catalog/attribute-values')
  @UseGuards(AuthGuard)
  async createAttributeValue(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'create-attribute-value' }, { user: req.user, dto: body })
    );
  }

  @Post('catalog/variants/assign-attribute')
  @UseGuards(AuthGuard)
  async assignAttributeToVariant(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'assign-attribute-to-variant' }, { user: req.user, dto: body })
    );
  }

  @Get('catalog/search')
  async searchProducts(@Query('q') query: string) {
    return firstValueFrom(
      this.catalogClient.send({ cmd: 'search-products' }, { query })
    );
  }

  // Discount endpoints
  @Get('discounts')
  async listDiscounts() {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'list-discounts' }, {})
    );
    } catch (err) {
      throw err;
    }
  }

  @Get('discounts/active')
  async getActiveDiscounts() {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'get-active-discounts' }, {})
    );
    } catch (err) {
      throw err;
    }
  }

  @Get('discounts/expired')
  async getExpiredDiscounts() {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'get-expired-discounts' }, {})
    );
    } catch (err) {
      throw err;
    }
  }

  @Get('discounts/:id')
  async getDiscount(@Param('id') id: string) {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'get-discount' }, { id })
    );
    } catch (err) {
      throw err;
    }
  }

  @Get('discounts/code/:code')
  async getDiscountByCode(@Param('code') code: string) {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'get-discount-by-code' }, { code })
    );
    } catch (err) {
      throw err;
    }
  }

  @Get('discounts/:id/stats')
  async getDiscountStats(@Param('id') id: string) {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'get-discount-stats' }, { id })
    );
    } catch (err) {
      throw err;
    }
  }

  @Get('discounts/user/:userId/usage')
  @UseGuards(AuthGuard)
  async getUserDiscountUsage(@Param('userId') userId: string) {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'get-user-discount-usage' }, { userId })
    );
    } catch (err) {
      throw err;
    }
  }

  @Post('discounts/validate')
  async validateDiscount(@Body() body: { code: string; userId: string; cartTotal: number }) {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'validate-discount' }, body)
    );
    } catch (err) {
      throw err;
    }
  }

  @Post('discounts/:id/apply')
  @UseGuards(AuthGuard)
  async applyDiscount(@Req() req, @Param('id') id: string) {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'apply-discount' }, { id, userId: req.user.id })
    );
    } catch (err) {
      throw err;
    }
  }

  @Post('discounts')
  @UseGuards(AuthGuard)
  async createDiscount(@Req() req, @Body() body: any) {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'create-discount' }, body)
    );
    } catch (err) {
      throw err;
    }
  }

  @Put('discounts/:id')
  @UseGuards(AuthGuard)
  async updateDiscount(@Req() req, @Param('id') id: string, @Body() body: any) {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'update-discount' }, { id, dto: body })
    );
    } catch (err) {
      throw err;
    }
  }

  @Delete('discounts/:id')
  @UseGuards(AuthGuard)
  async deleteDiscount(@Req() req, @Param('id') id: string) {
    try {
      return await firstValueFrom(
      this.discountClient.send({ cmd: 'delete-discount' }, { id })
    );
    } catch (err) {
      throw err;
    }
  }

  // Order endpoints
  @Post('orders')
  @UseGuards(AuthGuard)
  async createOrder(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.orderClient.send('order.create', { ...body, userId: req.user.id })
    );
  }

  @Get('orders')
  @UseGuards(AuthGuard)
  async listOrders(
    @Req() req,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('status') status?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const isAdmin = req.user?.roles?.includes('admin');
    const payload: any = { page, limit, status, startDate, endDate };
    if (!isAdmin) {
      payload.userId = req.user.id;
    }
    return firstValueFrom(
      this.orderClient.send('order.list', payload)
    );
  }

  @Get('orders/:orderId')
  @UseGuards(AuthGuard)
  async getOrder(@Req() req, @Param('orderId') orderId: string) {
    return firstValueFrom(
      this.orderClient.send('order.get', { orderId, userId: req.user.id })
    );
  }

  @Get('orders/:orderId/enriched')
  @UseGuards(AuthGuard)
  async getEnrichedOrder(@Req() req, @Param('orderId') orderId: string) {
    const isAdmin = req.user?.roles?.includes('admin');
    return firstValueFrom(
      this.orderClient.send('order.get-enriched', isAdmin
        ? { orderId }
        : { orderId, userId: req.user.id }
      )
    );
  }

  @Put('orders/:orderId/status')
  @UseGuards(AuthGuard)
  async updateOrderStatus(@Req() req, @Param('orderId') orderId: string, @Body() body: { status: string }) {
    const isAdmin = req.user?.roles?.includes('admin');
    return firstValueFrom(
      this.orderClient.send('order.update-status', isAdmin
        ? { orderId, status: body.status }
        : { orderId, userId: req.user.id, status: body.status }
      )
    );
  }

  @Post('orders/:orderId/pay')
  @UseGuards(AuthGuard)
  async payOrder(@Req() req, @Param('orderId') orderId: string, @Body() body: { paymentMethod: string; paymentDetails: any }) {
    return firstValueFrom(
      this.orderClient.send('order.pay', { 
        orderId, 
        userId: req.user.id, 
        paymentMethod: body.paymentMethod,
        paymentDetails: body.paymentDetails
      })
    );
  }

  @Post('orders/:orderId/refund')
  @UseGuards(AuthGuard)
  async refundOrder(@Req() req, @Param('orderId') orderId: string, @Body() body: { reason: string; amount?: number }) {
    return firstValueFrom(
      this.orderClient.send('order.refund', { 
        orderId, 
        userId: req.user.id, 
        reason: body.reason,
        amount: body.amount
      })
    );
  }

  // Wishlist endpoints
  @Get('wishlist')
  @UseGuards(AuthGuard)
  async getUserWishlist(@Req() req) {
    // Fetch wishlist with items
    const wishlist = await firstValueFrom(
      this.wishlistClient.send({ cmd: 'get-user-wishlist' }, { userId: req.user.id })
    );
    // Enrich each item with product and variant details
    const enrichedItems = await Promise.all(
      (wishlist.items || []).map(async (item) => {
        let product = null;
        let variant = null;
        try {
          product = await firstValueFrom(
            this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId })
          );
        } catch (e) {}
        if (item.variantId) {
          try {
            variant = await firstValueFrom(
              this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId })
            );
          } catch (e) {}
        }
        return {
          ...item,
          product,
          variant,
        };
      })
    );
    return { ...wishlist, items: enrichedItems };
  }

  @Post('wishlist')
  @UseGuards(AuthGuard)
  async addToWishlist(@Req() req, @Body() body: { productId: string; variantId?: string }) {
    try {
      return await firstValueFrom(
      this.wishlistClient.send({ cmd: 'add-to-wishlist' }, { 
        userId: req.user.id, 
        productId: body.productId,
          variantId: body.variantId,
        }),
    );
    } catch (error: any) {
      const message = error?.message || 'Failed to add to wishlist';
      throw new ConflictException(message);
    }
  }

  @Delete('wishlist/items/:itemId')
  @UseGuards(AuthGuard)
  async removeFromWishlist(@Req() req, @Param('itemId') itemId: string) {
    return firstValueFrom(
      this.wishlistClient.send({ cmd: 'remove-from-wishlist' }, { 
        userId: req.user.id, 
        itemId 
      })
    );
  }

  @Get('wishlist/items')
  @UseGuards(AuthGuard)
  async getWishlistItems(@Req() req) {
    return firstValueFrom(
      this.wishlistClient.send({ cmd: 'get-wishlist-items' }, { userId: req.user.id })
    );
  }

  @Delete('wishlist/clear')
  @UseGuards(AuthGuard)
  async clearWishlist(@Req() req) {
    return firstValueFrom(
      this.wishlistClient.send({ cmd: 'clear-wishlist' }, { userId: req.user.id })
    );
  }

  @Get('wishlist/check/:productId')
  @UseGuards(AuthGuard)
  async isInWishlist(@Req() req, @Param('productId') productId: string, @Query('variantId') variantId?: string) {
    return firstValueFrom(
      this.wishlistClient.send({ cmd: 'is-in-wishlist' }, { 
        userId: req.user.id, 
        productId,
        variantId
      })
    );
  }

  @Get('wishlist/stats')
  @UseGuards(AuthGuard)
  async getWishlistStats(@Req() req) {
    return firstValueFrom(
      this.wishlistClient.send({ cmd: 'get-wishlist-stats' }, { userId: req.user.id })
    );
  }

  // Notification endpoints
  @Get('notifications')
  @UseGuards(AuthGuard)
  async getUserNotifications(@Req() req) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'get-user-notifications' }, { userId: req.user.id })
    );
  }

  @Get('notifications/:notificationId')
  @UseGuards(AuthGuard)
  async getNotificationById(@Req() req, @Param('notificationId') notificationId: string) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'get-notification-by-id' }, { notificationId })
    );
  }

  @Put('notifications/:notificationId/read')
  @UseGuards(AuthGuard)
  async markNotificationAsRead(@Req() req, @Param('notificationId') notificationId: string) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'mark-notification-read' }, { notificationId, userId: req.user.id })
    );
  }

  @Get('notifications/unread/count')
  @UseGuards(AuthGuard)
  async getUnreadCount(@Req() req) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'get-unread-count' }, { userId: req.user.id })
    );
  }

  @Get('notifications/stats')
  @UseGuards(AuthGuard)
  async getNotificationStats(@Req() req) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'get-notification-stats' }, { userId: req.user.id })
    );
  }

  @Post('notifications/send')
  @UseGuards(AuthGuard)
  async sendNotification(@Req() req, @Body() body: {
    userId: string;
    eventType: string;
    title?: string;
    message: string;
    data?: any;
    channels?: ('email' | 'sms' | 'push')[];
  }) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'send-notification' }, body)
    );
  }

  @Post('notifications/send-email')
  @UseGuards(AuthGuard)
  async sendEmail(@Req() req, @Body() body: { to: string; subject: string; body: string }) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'send-email' }, body)
    );
  }

  @Post('notifications/send-sms')
  @UseGuards(AuthGuard)
  async sendSMS(@Req() req, @Body() body: { to: string; message: string }) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'send-sms' }, body)
    );
  }

  @Post('notifications/send-push')
  @UseGuards(AuthGuard)
  async sendPushNotification(@Req() req, @Body() body: {
    userId: string;
    title: string;
    body: string;
    data?: any;
  }) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'send-push' }, body)
    );
  }

  @Post('notifications/send-bulk')
  @UseGuards(AuthGuard)
  async sendBulkNotifications(@Req() req, @Body() body: {
    userIds: string[];
    eventType: string;
    title?: string;
    message: string;
    data?: any;
    channels?: ('email' | 'sms' | 'push')[];
  }) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'send-bulk-notifications' }, body)
    );
  }

  @Get('notifications/all')
  @UseGuards(AuthGuard)
  async getAllNotifications(@Req() req) {
    return firstValueFrom(
      this.notificationClient.send({ cmd: 'get-all-notifications' }, {})
    );
  }

  // Payment endpoints
  @Post('payments')
  @UseGuards(AuthGuard)
  async createPayment(@Req() req, @Body() body: {
    orderId: string;
    amount: number;
    currency: string;
    paymentMethod: string;
    paymentProvider: string;
    billingAddress?: any;
    shippingAddress?: any;
    description?: string;
    metadata?: any;
  }) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'create-payment' }, { ...body, userId: req.user.id })
    );
  }

  @Post('payments/:paymentId/process')
  @UseGuards(AuthGuard)
  async processPayment(@Req() req, @Param('paymentId') paymentId: string, @Body() body: {
    paymentIntentId?: string;
    transactionId?: string;
    paymentDetails?: any;
  }) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'process-payment' }, { paymentId, ...body })
    );
  }

  @Get('payments/:paymentId')
  @UseGuards(AuthGuard)
  async getPaymentById(@Req() req, @Param('paymentId') paymentId: string) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'get-payment-by-id' }, { paymentId })
    );
  }

  @Get('payments/order/:orderId')
  @UseGuards(AuthGuard)
  async getPaymentByOrderId(@Req() req, @Param('orderId') orderId: string) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'get-payment-by-order-id' }, { orderId })
    );
  }

  @Get('payments/user')
  @UseGuards(AuthGuard)
  async getUserPayments(@Req() req) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'get-user-payments' }, { userId: req.user.id })
    );
  }

  @Post('payments/:paymentId/refund')
  @UseGuards(AuthGuard)
  async refundPayment(@Req() req, @Param('paymentId') paymentId: string, @Body() body: {
    amount?: number;
    reason?: string;
    metadata?: any;
  }) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'refund-payment' }, { paymentId, ...body })
    );
  }

  @Post('payments/:paymentId/cancel')
  @UseGuards(AuthGuard)
  async cancelPayment(@Req() req, @Param('paymentId') paymentId: string) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'cancel-payment' }, { paymentId })
    );
  }

  @Get('payments/stats')
  @UseGuards(AuthGuard)
  async getPaymentStats(@Req() req) {
    // If admin, get global stats; else, user-specific
    const isAdmin = req.user?.roles?.includes('admin');
    const payload = isAdmin ? {} : { userId: req.user.id };
    try {
      const stats = await firstValueFrom(
        this.paymentClient.send({ cmd: 'get-payment-stats' }, payload)
      );
      return stats;
    } catch (error) {
      throw error;
    }
  }

  @Get('payments/status/:status')
  @UseGuards(AuthGuard)
  async getPaymentsByStatus(@Req() req, @Param('status') status: string) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'get-payments-by-status' }, { status })
    );
  }

  @Get('payments/date-range')
  @UseGuards(AuthGuard)
  async getPaymentsByDateRange(@Req() req, @Query('startDate') startDate: string, @Query('endDate') endDate: string) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'get-payments-by-date-range' }, { 
        startDate: new Date(startDate), 
        endDate: new Date(endDate) 
      })
    );
  }

  @Put('payments/:paymentId/status')
  @UseGuards(AuthGuard)
  async updatePaymentStatus(@Req() req, @Param('paymentId') paymentId: string, @Body() body: {
    status: string;
    reason?: string;
  }) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'update-payment-status' }, { paymentId, ...body })
    );
  }

  @Get('payments/methods')
  async getPaymentMethods() {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'get-payment-methods' }, {})
    );
  }

  @Get('payments/providers')
  async getPaymentProviders() {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'get-payment-providers' }, {})
    );
  }

  @Post('payments/validate-method')
  @UseGuards(AuthGuard)
  async validatePaymentMethod(@Req() req, @Body() body: { method: string; amount: number }) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'validate-payment-method' }, body)
    );
  }

  @Get('payments/all')
  @UseGuards(AuthGuard)
  async getAllPayments(@Req() req) {
    return firstValueFrom(
      this.paymentClient.send({ cmd: 'get-all-payments' }, {})
    );
  }

  // Profile endpoints
  @Get('profile')
  @UseGuards(AuthGuard)
  async getProfile(@Req() req) {
    try {
      return await firstValueFrom(
        this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id })
      );
    } catch (error) {
      // Try to extract the error message from all possible locations
      let msg = '';
      if (error?.message) msg = error.message;
      else if (error?.response?.message) msg = error.response.message;
      else if (typeof error === 'string') msg = error;
      else msg = JSON.stringify(error);
      // Treat all Internal server error from profile as 404
      if (
        (typeof msg === 'string' && msg.includes('Profile not found')) ||
        (error.status === 'error' && (error.message === 'Profile not found' || error.message === 'Internal server error'))
      ) {
        throw new NotFoundException('Profile not found');
      }
      if (Array.isArray(msg) && msg.some((m) => m.includes('Profile not found'))) {
        throw new NotFoundException('Profile not found');
      }
      throw error;
    }
  }

  @Get('profile/with-addresses')
  @UseGuards(AuthGuard)
  async getProfileWithAddresses(@Req() req) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'get-profile-with-addresses' }, { userId: req.user.id })
    );
  }

  @Post('profile')
  @UseGuards(AuthGuard)
  async createProfile(@Req() req, @Body() body: any) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'create-profile' }, { ...body, userId: req.user.id })
    );
  }

  @Put('profile')
  @UseGuards(AuthGuard)
  async updateProfile(@Req() req, @Body() body: any) {
    try {
      // First ensure profile exists
      try {
        await firstValueFrom(
          this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id })
        );
      } catch (error) {
        if (error.message?.includes('Profile not found')) {
          // Auto-create profile if it doesn't exist
          await firstValueFrom(
            this.profileClient.send({ cmd: 'create-profile' }, { 
              userId: req.user.id,
              email: req.user.email || null,
              ...body
            })
          );
          // Return the newly created profile
          return await firstValueFrom(
            this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id })
          );
        } else {
          throw error;
        }
      }

      // Profile exists, update it
      return await firstValueFrom(
        this.profileClient.send({ cmd: 'update-profile' }, { userId: req.user.id, dto: body })
      );
    } catch (error) {
      throw error;
    }
  }

  @Delete('profile')
  @UseGuards(AuthGuard)
  async deleteProfile(@Req() req) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'delete-profile' }, { userId: req.user.id })
    );
  }

  @Get('profile/addresses')
  @UseGuards(AuthGuard)
  async getAddressesByProfile(@Req() req) {
    try {
      // First get profile to get profileId, then get addresses
      const profile = await firstValueFrom(
        this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id })
      );
      return await firstValueFrom(
        this.profileClient.send({ cmd: 'get-addresses-by-profile' }, { profileId: profile.id })
      );
    } catch (error) {
      // If profile doesn't exist, return empty addresses array
      if (error.message?.includes('Profile not found')) {
        return [];
      }
      throw error;
    }
  }

  @Get('profile/addresses/:addressId')
  @UseGuards(AuthGuard)
  async getAddress(@Req() req, @Param('addressId') addressId: string) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'get-address' }, { addressId })
    );
  }

  @Get('profile/addresses/default')
  @UseGuards(AuthGuard)
  async getDefaultAddress(@Req() req) {
    // First get profile to get profileId, then get default address
    const profile = await firstValueFrom(
      this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id })
    );
    return firstValueFrom(
      this.profileClient.send({ cmd: 'get-default-address' }, { profileId: profile.id })
    );
  }

  @Post('profile/addresses')
  @UseGuards(AuthGuard)
  async createAddress(@Req() req, @Body() body: any) {
    try {
      // First ensure profile exists
      let profile;
      try {
        profile = await firstValueFrom(
          this.profileClient.send({ cmd: 'get-profile' }, { userId: req.user.id })
        );
      } catch (error) {
        if (error.message?.includes('Profile not found')) {
          // Auto-create profile if it doesn't exist
          profile = await firstValueFrom(
            this.profileClient.send({ cmd: 'create-profile' }, { 
              userId: req.user.id,
              email: req.user.email || null
            })
          );
        } else {
          throw error;
        }
      }

      return await firstValueFrom(
        this.profileClient.send({ cmd: 'create-address' }, { 
          ...body, 
          profileId: profile.id 
        })
      );
    } catch (error) {
      throw error;
    }
  }

  @Put('profile/addresses/:addressId')
  @UseGuards(AuthGuard)
  async updateAddress(@Req() req, @Param('addressId') addressId: string, @Body() body: any) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'update-address' }, { addressId, dto: body })
    );
  }

  @Delete('profile/addresses/:addressId')
  @UseGuards(AuthGuard)
  async deleteAddress(@Req() req, @Param('addressId') addressId: string) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'delete-address' }, { addressId })
    );
  }

  @Put('profile/addresses/:addressId/default')
  @UseGuards(AuthGuard)
  async setDefaultAddress(@Req() req, @Param('addressId') addressId: string) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'set-default-address' }, { addressId })
    );
  }

  @Post('profile/validate-exists')
  @UseGuards(AuthGuard)
  async validateProfileExists(@Req() req) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'validate-profile-exists' }, { userId: req.user.id })
    );
  }

  @Post('profile/validate-address')
  @UseGuards(AuthGuard)
  async validateAddressBelongsToUser(@Req() req, @Body() body: { addressId: string }) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'validate-address-belongs-to-user' }, { addressId: body.addressId, userId: req.user.id })
    );
  }

  @Post('profile/search')
  @UseGuards(AuthGuard)
  async searchProfiles(@Req() req, @Body() body: { query: string }) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'search-profiles' }, body)
    );
  }

  @Post('profile/bulk')
  @UseGuards(AuthGuard)
  async getProfilesByUserIds(@Req() req, @Body() body: { userIds: string[] }) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'get-profiles-by-user-ids' }, body)
    );
  }

  @Get('profile/stats')
  @UseGuards(AuthGuard)
  async getProfileStats(@Req() req) {
    return firstValueFrom(
      this.profileClient.send({ cmd: 'get-profile-stats' }, {})
    );
  }

  // Review endpoints
  @Get('reviews/product/:productId')
  async getProductReviews(
    @Param('productId') productId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20'
  ) {
    return firstValueFrom(
      this.reviewClient.send(
        { cmd: 'get-product-reviews' },
        { productId, page: parseInt(page, 10), limit: parseInt(limit, 10) }
      )
    );
  }

  @Get('reviews/user')
  @UseGuards(AuthGuard)
  async getUserReviews(@Req() req) {
    return firstValueFrom(
      this.reviewClient.send({ cmd: 'get-user-reviews' }, { userId: req.user.id })
    );
  }

  @Post('reviews')
  @UseGuards(AuthGuard)
  async createReview(@Req() req, @Body() body: {
    productId: string;
    rating: number;
    comment?: string;
  }) {
    return firstValueFrom(
      this.reviewClient.send({ cmd: 'create-review' }, { ...body, userId: req.user.id })
    );
  }

  @Get('reviews/check/:productId')
  @UseGuards(AuthGuard)
  async hasUserReviewed(@Req() req, @Param('productId') productId: string) {
    return firstValueFrom(
      this.reviewClient.send({ cmd: 'has-user-reviewed' }, { userId: req.user.id, productId })
    );
  }

  @Delete('admin/reviews/:reviewId/hard')
  async hardDeleteReview(@Param('reviewId') reviewId: string) {
    return firstValueFrom(
      this.reviewClient.send({ cmd: 'hard-delete-review' }, { reviewId })
    );
  }

  @Get('admin/reviews')
  async getAllReviews() {
    return firstValueFrom(
      this.reviewClient.send({ cmd: 'get-all-reviews' }, {})
    );
  }

  // IMAGE ENDPOINTS (RESTORED)

  // Upload product images
  @Post('images/upload-product')
  @UseInterceptors(FilesInterceptor('files'))
  async uploadProductImages(@UploadedFiles() files: Express.Multer.File[], @Body() body: { productId: string }) {
    // Convert files to base64 for microservice
    const filesBase64 = files.map(file => ({
      ...file,
      buffer: file.buffer.toString('base64'),
    }));
    return firstValueFrom(
      this.imageClient.send({ cmd: 'upload-product-images' }, {
        files: filesBase64,
        dto: { productId: body.productId }
      })
    );
  }

  // Get all images for a product
  @Get('images/product/:productId')
  async getProductImages(@Param('productId') productId: string) {
    return firstValueFrom(
      this.imageClient.send({ cmd: 'get-product-images' }, { productId })
    );
  }

  // Get a single image by id
  @Get('images/:imageId')
  async getImage(@Param('imageId') imageId: string) {
    return firstValueFrom(
      this.imageClient.send({ cmd: 'get-image' }, { imageId })
    );
  }

  // Delete an image by id
  @Delete('images/:imageId')
  async deleteImage(@Param('imageId') imageId: string) {
    return firstValueFrom(
      this.imageClient.send({ cmd: 'delete-image' }, { imageId })
    );
  }

  // Set an image as primary for an entity
  @Post('images/:imageId/set-primary')
  async setPrimaryImage(@Param('imageId') imageId: string) {
    return firstValueFrom(
      this.imageClient.send({ cmd: 'set-primary-image' }, { imageId })
    );
  }

  @Get('purchased-products')
  @UseGuards(AuthGuard)
  async getPurchasedProducts(@Req() req) {
    return firstValueFrom(
      this.orderClient.send('get-user-purchased-products', { userId: req.user.id })
    );
  }
}







