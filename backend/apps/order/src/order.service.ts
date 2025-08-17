import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, IsNull, In } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto, ListOrdersDto, PayOrderDto, RequestRefundDto } from './dto';
import { OrderStatus } from './dto/update-order-status.dto';
import { ClientProxy, ClientProxyFactory, Transport, RedisOptions } from '@nestjs/microservices';
import { RpcException } from '@nestjs/microservices';
import { Payment } from './entities/payment.entity';
import { Refund } from './entities/refund.entity';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);
  private catalogClient: ClientProxy;
  private discountClient: ClientProxy;
  private cartClient: ClientProxy;
  private paymentClient: ClientProxy;

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly dataSource: DataSource,
  ) {
    this.catalogClient = ClientProxyFactory.create({
      transport: Transport.REDIS,
      options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
    } as RedisOptions);
    this.discountClient = ClientProxyFactory.create({
      transport: Transport.REDIS,
      options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
    } as RedisOptions);
    this.cartClient = ClientProxyFactory.create({
      transport: Transport.REDIS,
      options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
    } as RedisOptions);
    this.paymentClient = ClientProxyFactory.create({
      transport: Transport.REDIS,
      options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
    } as RedisOptions);
  }

  async createOrder(data: CreateOrderDto) {
    const { userId, shippingAddress, items, discountCode } = data;
    if (!items || items.length === 0) {
      throw new Error('No items to order');
    }
    
    // 1. Validate items and get price from catalog
    const productVariants: Array<{
      productId: string;
      variantId: string;
      price: string;
      stockQuantity?: number;
      categoryId?: string;
      subcategoryId?: string;
    }> = [];
    
    for (const item of items) {
      try {
        // Get product details with timeout
        const product = await Promise.race([
          this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId }).toPromise(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 5000))
        ]);
        
        console.log(`Catalog service returned for product ${item.productId}:`, product);
        
        if (!product || !product.isActive) {
          throw new Error(`Product ${item.productId} not found or inactive`);
        }

        // Get variant details with timeout
        const variant = await Promise.race([
          this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId }).toPromise(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 5000))
        ]);
        
        if (!variant || !variant.isActive) {
          throw new Error(`Variant ${item.variantId} not found or inactive`);
        }

        // Check if variant belongs to the product
        if (variant.productId !== item.productId) {
          throw new Error(`Variant ${item.variantId} does not belong to product ${item.productId}`);
        }

        // Check stock availability
        if (variant.stockQuantity !== undefined && item.quantity > variant.stockQuantity) {
          throw new Error(`Insufficient stock for variant ${item.variantId}. Available: ${variant.stockQuantity}, Requested: ${item.quantity}`);
        }

        productVariants.push({
          productId: item.productId,
          variantId: item.variantId,
          price: variant.price,
          stockQuantity: variant.stockQuantity,
          categoryId: variant.categoryId,
          subcategoryId: variant.subcategoryId
        });
      } catch (err) {
        console.error(`Failed to validate item ${item.productId}:${item.variantId}:`, err.message);
        // Re-throw RpcException as-is, don't wrap it
        if (err instanceof RpcException) {
          throw err;
        }
        throw new RpcException(`Failed to validate item: ${err.message}`);
      }
    }

    // 2. Calculate totals
    let totalAmount = 0;
    const orderItems: Partial<OrderItem>[] = [];
    for (const item of items) {
      const variant = productVariants.find(v => v.variantId === item.variantId);
      if (!variant) {
        throw new Error(`Variant ${item.variantId} not found in validated variants`);
      }
      const unitPrice = parseFloat(variant.price);
      const totalPrice = unitPrice * item.quantity;
      totalAmount += totalPrice;
      orderItems.push({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        unitPrice: unitPrice.toFixed(2),
        totalPrice: totalPrice.toFixed(2),
      });
    }

    // 3. Apply discount if present
    let finalAmount = totalAmount;
    let discountApplied: any = null;
    let discountId = null;
    
    if (discountCode) {
      try {
        // Build per-item info for discount validation using productVariants
        const discountItems = productVariants.map(variant => ({
          productId: Number(variant.productId),
          categoryId: variant.categoryId !== undefined && variant.categoryId !== null ? Number(variant.categoryId) : undefined,
          subcategoryId: variant.subcategoryId !== undefined && variant.subcategoryId !== null ? Number(variant.subcategoryId) : undefined,
          price: Number(variant.price),
          quantity: items.find(i => i.variantId === variant.variantId)?.quantity || 1,
        }));
        console.log('Discount items:', JSON.stringify(discountItems, null, 2));
        const discountResult = await Promise.race([
          this.discountClient.send({ cmd: 'validate-discount' }, {
            code: discountCode,
            userId: parseInt(userId),
            items: discountItems,
          }).toPromise(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Discount service timeout')), 5000))
        ]);
        
        console.log('Discount validation result:', discountResult);
        
        if (discountResult && discountResult.isValid) {
          finalAmount = discountResult.finalAmount;
          discountApplied = {
            discountAmount: discountResult.totalDiscount,
            finalAmount: discountResult.finalAmount,
            message: discountResult.message
          };
          // discountId = ... (set to null or remove if not needed)
        } else {
          throw new Error(discountResult?.message || 'Invalid discount code');
        }
      } catch (err) {
        console.warn('Discount validation failed:', err.message);
        throw new RpcException(`Discount validation failed: ${err.message}`);
      }
    }

    // 4. Save order and order items in a transaction
    let savedOrder;
    await this.dataSource.transaction(async manager => {
      const order = manager.create(Order, {
        userId,
        totalAmount: totalAmount.toFixed(2),
        status: 'pending',
        paymentStatus: 'pending',
        discountCode: discountCode || undefined,
        finalAmount: finalAmount.toFixed(2),
        shippingAddress,
      });
      savedOrder = await manager.save(Order, order);
      for (const item of orderItems) {
        await manager.save(OrderItem, {
          ...item,
          orderId: savedOrder.id,
        });
      }
    });
    
    // 5. Apply discount usage if discount was used
    if (discountId && discountApplied) {
      try {
        await Promise.race([
          this.discountClient.send({ cmd: 'apply-discount' }, {
            id: discountId,
            userId: userId
          }).toPromise(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Discount service timeout')), 5000))
        ]);
        console.log('Discount applied successfully');
      } catch (err) {
        console.warn('Failed to apply discount usage:', err.message);
        // Log but don't fail the order if discount usage tracking fails
      }
    }
    
    // 6. Optionally clear the user's cart
    try {
      await Promise.race([
        this.cartClient.send('cart.clear', { userId }).toPromise(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Cart service timeout')), 5000))
      ]);
    } catch (err) {
      console.warn('Cart clear failed:', err.message);
      // Log but don't fail the order if cart clear fails
    }

    // 7. Return the created order with items
    const createdOrder = await this.orderRepository.findOne({
      where: { id: savedOrder.id },
    });
    const createdItems = await this.orderItemRepository.find({
      where: { orderId: savedOrder.id },
    });
    return {
      order: createdOrder,
      items: createdItems,
      discount: discountApplied,
    };
  }

  async listOrders(data: ListOrdersDto) {
    const { userId, page = 1, limit = 10 } = data;
    const skip = (page - 1) * limit;
    const where: any = userId ? { userId, deletedAt: IsNull() } : { deletedAt: IsNull() };
    const [orders, total] = await this.orderRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
    return {
      data: orders,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getOrder(data: { orderId: string; userId?: string }) {
    const { orderId, userId } = data;
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      throw new Error('Order not found');
    }
    if (userId && order.userId !== userId) {
      throw new Error('Unauthorized');
    }
    const items = await this.orderItemRepository.find({ where: { orderId } });
    return {
      order,
      items,
    };
  }

  async getEnrichedOrder(data: { orderId: string; userId?: string }) {
    try {
    const { orderId, userId } = data;
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      throw new RpcException('Order not found');
    }
    if (userId && order.userId !== userId) {
      throw new RpcException('Unauthorized');
    }
    
    const items = await this.orderItemRepository.find({ where: { orderId } });
    
    // Enrich each order item with product and variant details
    const enrichedItems = await Promise.all(
      items.map(async (item) => {
        try {
          // Get product details
          const product = await Promise.race([
            this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId }).toPromise(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 3000))
          ]);

          // Get variant details
          const variant = await Promise.race([
            this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId }).toPromise(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 3000))
          ]);

          // Get variant attributes
          let attributes = {};
          try {
            attributes = await Promise.race([
              this.catalogClient.send({ cmd: 'get-variant-attributes' }, { variantId: item.variantId }).toPromise(),
              new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 3000))
            ]);
          } catch (attrErr) {
            console.warn('Failed to get variant attributes:', attrErr.message);
          }

          return {
            ...item,
            product: product ? {
              id: product.id,
              name: product.name,
              description: product.description,
              basePrice: product.basePrice,
              slug: product.slug
            } : null,
            variant: variant ? {
              id: variant.id,
              sku: variant.sku,
              price: variant.price,
              stockQuantity: variant.stockQuantity
            } : null,
            attributes
          };
        } catch (err) {
          console.warn(`Failed to enrich order item ${item.id}:`, err.message);
          return {
            ...item,
            product: null,
            variant: null,
            attributes: {},
            error: 'Failed to fetch product details'
          };
        }
      })
    );

    return {
      order,
      items: enrichedItems,
    };
    } catch (err) {
      // Log the error and return a user-friendly error
      this.logger?.error?.('Failed to get enriched order:', err);
      throw new RpcException('Failed to load order details');
    }
  }

  async updateOrderStatus(data: { orderId: string; status: OrderStatus }) {
    const { orderId, status } = data;
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      throw new Error('Order not found');
    }
    order.status = status;
    if (status === OrderStatus.CANCELLED) {
      order.deletedAt = new Date();
    }
    await this.orderRepository.save(order);
    return { order };
  }

  async payOrder(data: PayOrderDto) {
    const { orderId, amount, method, transactionId, userId } = data;
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      throw new Error('Order not found');
    }
    // Call Payment Service to create/process payment
    const paymentResult = await this.paymentClient.send({ cmd: 'create-payment' }, {
      userId: userId || order.userId,
      orderId,
      amount,
      paymentMethod: method,
      paymentProvider: 'default', // or pass as needed
    }).toPromise();
    // Update order payment status based on payment result
    if (paymentResult && paymentResult.status === 'paid') {
    order.paymentStatus = 'paid';
    await this.orderRepository.save(order);
    }
    return {
      order,
      payment: paymentResult,
    };
  }

  async refundOrder(data: RequestRefundDto) {
    const { orderId, paymentId, amount, reason, userId } = data;
    // Call Payment Service to process refund
    const refundResult = await this.paymentClient.send({ cmd: 'refund-payment' }, {
      paymentId,
      amount,
      reason,
      userId,
    }).toPromise();
    // Optionally update local refund records or order status if needed
    return {
      refund: refundResult,
    };
  }

  async hasUserOrderedProduct(userId: string, productId: string): Promise<boolean> {
    // Query for orders with status PAID or COMPLETED containing the product
    const order = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoin('order.items', 'item')
      .where('order.userId = :userId', { userId })
      .andWhere('item.productId = :productId', { productId })
      .andWhere('order.status IN (:...statuses)', { statuses: ['PAID', 'COMPLETED'] })
      .getOne();
    return !!order;
  }

  async getUserPurchasedProducts(userId: string) {
    // 1. Get all shipped/delivered orders for the user
    const orders = await this.orderRepository.find({
      where: {
        userId,
        status: In(['shipped', 'delivered']),
        deletedAt: IsNull(),
      },
    });
    if (!orders.length) return { products: [] };
    const orderIds = orders.map(o => o.id);
    // 2. Get all items for these orders
    const items = await this.orderItemRepository.find({
      where: { orderId: In(orderIds) },
    });
    // 3. Collect unique productIds
    const uniqueProductIds = Array.from(new Set(items.map(i => i.productId)));
    return { products: uniqueProductIds.map(productId => ({ productId })) };
  }
}
