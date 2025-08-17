import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { AddCartItemDto, UpdateCartItemDto } from './dto';
import { RpcException } from '@nestjs/microservices';
import { ClientProxy, ClientProxyFactory, Transport, RedisOptions } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CartService {
  private discountClient: ClientProxy;

  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>,
    @Inject('CATALOG_SERVICE') private readonly catalogClient: ClientProxy,
    @Inject('IMAGE_SERVICE') private readonly imageClient: ClientProxy,
  ) {
    this.discountClient = ClientProxyFactory.create({
      transport: Transport.REDIS,
      options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
    } as RedisOptions);
  }

  private async validateProductAndVariant(productId: string, variantId: string): Promise<{
    product: any;
    variant: any;
    currentPrice: string;
  }> {
    try {
      // Get product from catalog service
      const product: any = await firstValueFrom(
        this.catalogClient.send({ cmd: 'get-product' }, { productId })
      );

      if (!product) {
        throw new RpcException('Product not found');
      }

      if (!product.isActive) {
        throw new RpcException('Product is not available');
      }

      // Get variant from catalog service
      const variant: any = await firstValueFrom(
        this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId })
      );

      if (!variant) {
        throw new RpcException('Product variant not found');
      }

      if (!variant.isActive) {
        throw new RpcException('Product variant is not available');
      }

      // Check if variant belongs to the product
      if (variant.productId !== productId) {
        throw new RpcException('Variant does not belong to the specified product');
      }

      // Check stock availability (if implemented in catalog service)
      if (variant.stockQuantity !== undefined && variant.stockQuantity <= 0) {
        throw new RpcException('Product variant is out of stock');
      }

      return {
        product,
        variant,
        currentPrice: variant.price || product.price || '0.00'
      };
    } catch (err) {
      // If catalog service is not available, allow the operation but log a warning
      if (err.message?.includes('ECONNREFUSED') || err.message?.includes('timeout')) {
        console.warn('Catalog service not available, proceeding without validation');
        return {
          product: { id: productId, isActive: true },
          variant: { id: variantId, productId, isActive: true, stockQuantity: 999 },
          currentPrice: '0.00'
        };
      }
      
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to validate product: ' + (err.message || 'Internal server error'));
    }
  }

  async getCartByUser(userId: string): Promise<Cart | null> {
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
    } catch (err) {
      throw new RpcException('Failed to get cart: ' + (err.message || 'Internal server error'));
    }
  }

  async addItemToCart(userId: string, dto: AddCartItemDto): Promise<Cart | null> {
    try {
      // Validate input
      if (dto.quantity <= 0) {
        throw new RpcException('Quantity must be greater than 0');
      }

      if (!dto.productId) {
        throw new RpcException('Product ID is required');
      }

      // Fetch product from catalog service
      const product: any = await firstValueFrom(
        this.catalogClient.send({ cmd: 'get-product' }, { productId: dto.productId })
      );
      if (!product) {
        throw new RpcException('Product not found');
      }
      if (!product.isActive) {
        throw new RpcException('Product is not available');
      }

      // Check if product has variants
      let variant: any = null;
      let currentPrice = product.basePrice || product.price || '0.00';
      if (product.variants && Array.isArray(product.variants) && product.variants.length > 0) {
        // Product has variants, require variantId
        if (!dto.variantId) {
          throw new RpcException('Variant ID is required for this product');
        }
        // Validate variant
        variant = await firstValueFrom(
          this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: dto.variantId })
        );
        if (!variant) {
          throw new RpcException('Product variant not found');
        }
        if (!variant.isActive) {
          throw new RpcException('Product variant is not available');
        }
        if (variant.productId !== dto.productId) {
          throw new RpcException('Variant does not belong to the specified product');
        }
        if (variant.stockQuantity !== undefined && variant.stockQuantity <= 0) {
          throw new RpcException('Product variant is out of stock');
        }
        currentPrice = variant.price || product.price || '0.00';
      // Check stock availability for the requested quantity
      if (variant.stockQuantity !== undefined && dto.quantity > variant.stockQuantity) {
        throw new RpcException(`Only ${variant.stockQuantity} items available in stock`);
        }
      } else {
        // No variants, skip variant validation
        variant = null;
        // Optionally, check product-level stock if available
        if (product.stockQuantity !== undefined && product.stockQuantity <= 0) {
          throw new RpcException('Product is out of stock');
        }
        if (product.stockQuantity !== undefined && dto.quantity > product.stockQuantity) {
          throw new RpcException(`Only ${product.stockQuantity} items available in stock`);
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

      // Check if item already exists (by productId and variantId, normalizing null/undefined)
      const normVariantId = dto.variantId ?? null;
      let existingItem = cart.items.find(
        i => i.productId === dto.productId && ((i.variantId ?? null) === normVariantId)
      );
      
      if (existingItem) {
        // Check if total quantity exceeds stock
        const newTotalQuantity = existingItem.quantity + dto.quantity;
        if (variant && variant.stockQuantity !== undefined && newTotalQuantity > variant.stockQuantity) {
          throw new RpcException(`Cannot add ${dto.quantity} more items. Only ${variant.stockQuantity - existingItem.quantity} additional items available`);
        }
        if (!variant && product.stockQuantity !== undefined && newTotalQuantity > product.stockQuantity) {
          throw new RpcException(`Cannot add ${dto.quantity} more items. Only ${product.stockQuantity - existingItem.quantity} additional items available`);
        }
        // Update existing item
        existingItem.quantity = newTotalQuantity;
        existingItem.unitPrice = currentPrice; // Update with current price
        if (dto.variantSku) {
          existingItem.variantSku = dto.variantSku;
        }
        await this.cartItemRepository.save(existingItem);
      } else {
        // Create new item
        const newItem = this.cartItemRepository.create({
          cartId: cart.id,
          productId: dto.productId,
          variantId: dto.variantId,
          quantity: dto.quantity,
          unitPrice: currentPrice, // Use current price from catalog
          variantSku: dto.variantSku,
        });
        await this.cartItemRepository.save(newItem);
      }
      
      return this.getCartByUser(userId);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to add item to cart: ' + (err.message || 'Internal server error'));
    }
  }

  async updateCartItem(userId: string, cartItemId: string, dto: UpdateCartItemDto): Promise<Cart | null> {
    try {
      // Validate input
      if (dto.quantity <= 0) {
        throw new RpcException('Quantity must be greater than 0');
      }

      const cart = await this.cartRepository.findOne({ 
        where: { userId }, 
        relations: ['items'] 
      });
      
      if (!cart) {
        throw new RpcException('Cart not found');
      }
      
      const item = cart.items.find(i => i.id === cartItemId);
      if (!item) {
        throw new RpcException('Cart item not found');
      }

      // Validate stock availability for the new quantity
      const variant = await firstValueFrom(
        this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId })
      );

      if (variant && variant.stockQuantity !== undefined && dto.quantity > variant.stockQuantity) {
        throw new RpcException(`Only ${variant.stockQuantity} items available in stock`);
      }
      
      item.quantity = dto.quantity;
      await this.cartItemRepository.save(item);
      
      return this.getCartByUser(userId);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to update cart item: ' + (err.message || 'Internal server error'));
    }
  }

  async removeCartItem(userId: string, cartItemId: string): Promise<Cart | null> {
    try {
      const cart = await this.cartRepository.findOne({ 
        where: { userId }, 
        relations: ['items'] 
      });
      
      if (!cart) {
        throw new RpcException('Cart not found');
      }
      
      const item = cart.items.find(i => i.id === cartItemId);
      if (!item) {
        throw new RpcException('Cart item not found');
      }
      
      await this.cartItemRepository.remove(item);
      
      return this.getCartByUser(userId);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to remove cart item: ' + (err.message || 'Internal server error'));
    }
  }

  async clearCart(userId: string): Promise<Cart | null> {
    try {
      const cart = await this.cartRepository.findOne({ 
        where: { userId }, 
        relations: ['items'] 
      });
      
      if (!cart) {
        throw new RpcException('Cart not found');
      }
      
      if (cart.items.length > 0) {
        await this.cartItemRepository.remove(cart.items);
      }
      
      return this.getCartByUser(userId);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to clear cart: ' + (err.message || 'Internal server error'));
    }
  }

  async getCartItemById(cartItemId: string): Promise<CartItem | null> {
    try {
      return this.cartItemRepository.findOne({ where: { id: cartItemId } });
    } catch (err) {
      throw new RpcException('Failed to get cart item: ' + (err.message || 'Internal server error'));
    }
  }

  async getCartSummary(userId: string): Promise<{
    totalItems: number;
    totalValue: number;
    itemCount: number;
  }> {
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
    } catch (err) {
      throw new RpcException('Failed to get cart summary: ' + (err.message || 'Internal server error'));
    }
  }

  async mergeCarts(userId: string, guestCartItems: AddCartItemDto[]): Promise<Cart | null> {
    try {
      for (const item of guestCartItems) {
        await this.addItemToCart(userId, item);
      }
      return this.getCartByUser(userId);
    } catch (err) {
      throw new RpcException('Failed to merge carts: ' + (err.message || 'Internal server error'));
    }
  }

  async validateCartItems(userId: string): Promise<{
    valid: boolean;
    invalidItems: string[];
    message?: string;
  }> {
    try {
      const cart = await this.getCartByUser(userId);
      if (!cart || !cart.items) {
        return { valid: true, invalidItems: [] };
      }

      const invalidItems: string[] = [];

      for (const item of cart.items) {
        try {
          // Validate each item with catalog service
          const { product, variant } = await this.validateProductAndVariant(
            item.productId, 
            item.variantId
          );

          // Check if quantity is valid
          if (item.quantity <= 0) {
            invalidItems.push(item.id);
            continue;
          }

          // Check stock availability
          if (variant.stockQuantity !== undefined && item.quantity > variant.stockQuantity) {
            invalidItems.push(item.id);
            continue;
          }

          // Check if price has changed significantly (optional)
          const currentPrice = variant.price || product.price || '0.00';
          const priceDiff = Math.abs(parseFloat(currentPrice) - parseFloat(item.unitPrice || '0'));
          if (priceDiff > 0.01) { // Price changed by more than 1 cent
            // Update the price in cart
            item.unitPrice = currentPrice;
            await this.cartItemRepository.save(item);
          }

        } catch (err) {
          // Product or variant no longer exists or is invalid
          invalidItems.push(item.id);
        }
      }

      return {
        valid: invalidItems.length === 0,
        invalidItems,
        message: invalidItems.length > 0 ? 'Some items in your cart are invalid or out of stock' : undefined
      };
    } catch (err) {
      throw new RpcException('Failed to validate cart: ' + (err.message || 'Internal server error'));
    }
  }

  async cleanupExpiredCarts(): Promise<{ deleted: number }> {
    try {
      // Delete carts older than 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const result = await this.cartRepository
        .createQueryBuilder('cart')
        .where('cart.updatedAt < :date', { date: thirtyDaysAgo })
        .delete()
        .execute();

      return { deleted: result.affected || 0 };
    } catch (err) {
      throw new RpcException('Failed to cleanup expired carts: ' + (err.message || 'Internal server error'));
    }
  }

  async getEnrichedCartByUser(userId: string): Promise<any> {
    try {
      const cart = await this.getCartByUser(userId);
      if (!cart || !cart.items) {
        return cart;
      }

      // Enrich each cart item with product and variant details
      const enrichedItems = await Promise.all(
        cart.items.map(async (item) => {
          try {
            // Get product details
            const product = await firstValueFrom(
              this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId })
            );

            // Get variant details
            const variant = item.variantId ? await firstValueFrom(
              this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId })
            ) : null;

            // Get product image
            const primaryImage = await firstValueFrom(
              this.imageClient.send({ cmd: 'get-primary-image' }, { entityType: 'PRODUCT', entityId: product.id })
            );

            // Get variant attributes (size, color, etc.)
            let attributes = {};
            if (variant) {
              try {
                const variantAttributes = await firstValueFrom(
                  this.catalogClient.send({ cmd: 'get-variant-attributes' }, { variantId: item.variantId })
                );
                if (variantAttributes) {
                  attributes = variantAttributes;
                }
              } catch (attrErr) {
                // Attributes might not be available, continue without them
                console.warn('Failed to get variant attributes:', attrErr.message);
              }
            }

            // Set correct price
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
              price // for convenience
            };
          } catch (err) {
            // If product/variant not found, return item with error info
            console.warn(`Failed to enrich cart item ${item.id}:`, err.message);
            return {
              ...item,
              product: null,
              variant: null,
              attributes: {},
              error: 'Product or variant not available'
            };
          }
        })
      );

      return {
        ...cart,
        items: enrichedItems
      };
    } catch (err) {
      throw new RpcException('Failed to get enriched cart: ' + (err.message || 'Internal server error'));
    }
  }

  async validateDiscountCode(userId: string, discountCode: string): Promise<any> {
    try {
      // Get enriched cart for item details
      const cart = await this.getCartByUser(userId);
      if (!cart || !cart.items || cart.items.length === 0) {
        return {
          isValid: false,
          message: 'Cart is empty'
        };
      }
      // Fetch product details for each item
      const items = await Promise.all(cart.items.map(async (item) => {
        const product = await firstValueFrom(
          this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId })
        );
        return {
          productId: Number(item.productId),
          categoryId: product.categoryId ? Number(product.categoryId) : undefined,
          subcategoryId: product.subcategoryId ? Number(product.subcategoryId) : undefined,
          price: parseFloat(item.unitPrice || '0'),
          quantity: item.quantity
        };
      }));
      // Send per-item data to discount service
      const discountResult = await firstValueFrom(
        this.discountClient.send({ cmd: 'validate-discount' }, {
          code: discountCode,
          userId: parseInt(userId),
          items
        })
      );
      return discountResult;
    } catch (err) {
      console.warn('Discount validation failed:', err.message);
      return {
        isValid: false,
        message: err.message || 'Failed to validate discount code'
      };
    }
  }

  async getCartWithDiscountPreview(userId: string, discountCode?: string): Promise<any> {
    try {
      const enrichedCart = await this.getEnrichedCartByUser(userId);
      const cartSummary = await this.getCartSummary(userId);
      let discountInfo: any = null;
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
    } catch (err) {
      throw new RpcException('Failed to get cart with discount preview: ' + (err.message || 'Internal server error'));
    }
  }
}
