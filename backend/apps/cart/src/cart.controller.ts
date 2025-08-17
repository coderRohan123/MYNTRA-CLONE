import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CartService } from './cart.service';
import { AddCartItemDto, UpdateCartItemDto } from './dto';

@Controller()
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @MessagePattern({ cmd: 'get-cart' })
  async getCart(@Payload() data: { userId: string }) {
    return this.cartService.getCartByUser(data.userId);
  }

  @MessagePattern({ cmd: 'get-enriched-cart' })
  async getEnrichedCart(@Payload() data: { userId: string }) {
    return this.cartService.getEnrichedCartByUser(data.userId);
  }

  @MessagePattern({ cmd: 'add-cart-item' })
  async addItem(@Payload() data: { userId: string; dto: AddCartItemDto }) {
    return this.cartService.addItemToCart(data.userId, data.dto);
  }

  @MessagePattern({ cmd: 'update-cart-item' })
  async updateItem(@Payload() data: { userId: string; cartItemId: string; dto: UpdateCartItemDto }) {
    return this.cartService.updateCartItem(data.userId, data.cartItemId, data.dto);
  }

  @MessagePattern({ cmd: 'remove-cart-item' })
  async removeItem(@Payload() data: { userId: string; cartItemId: string }) {
    return this.cartService.removeCartItem(data.userId, data.cartItemId);
  }

  @MessagePattern({ cmd: 'clear-cart' })
  async clearCart(@Payload() data: { userId: string }) {
    return this.cartService.clearCart(data.userId);
  }

  @MessagePattern({ cmd: 'get-cart-item' })
  async getCartItem(@Payload() data: { cartItemId: string }) {
    return this.cartService.getCartItemById(data.cartItemId);
  }

  @MessagePattern({ cmd: 'get-cart-summary' })
  async getCartSummary(@Payload() data: { userId: string }) {
    return this.cartService.getCartSummary(data.userId);
  }

  @MessagePattern({ cmd: 'merge-carts' })
  async mergeCarts(@Payload() data: { userId: string; guestCartItems: AddCartItemDto[] }) {
    return this.cartService.mergeCarts(data.userId, data.guestCartItems);
  }

  @MessagePattern({ cmd: 'validate-cart' })
  async validateCart(@Payload() data: { userId: string }) {
    return this.cartService.validateCartItems(data.userId);
  }

  @MessagePattern({ cmd: 'cleanup-expired-carts' })
  async cleanupExpiredCarts() {
    return this.cartService.cleanupExpiredCarts();
  }

  @MessagePattern({ cmd: 'validate-discount-code' })
  async validateDiscountCode(@Payload() data: { userId: string; discountCode: string }) {
    return this.cartService.validateDiscountCode(data.userId, data.discountCode);
  }

  @MessagePattern({ cmd: 'get-cart-with-discount-preview' })
  async getCartWithDiscountPreview(@Payload() data: { userId: string; discountCode?: string }) {
    return this.cartService.getCartWithDiscountPreview(data.userId, data.discountCode);
  }
}
