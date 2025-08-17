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
var OrderService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const order_entity_1 = require("./entities/order.entity");
const order_item_entity_1 = require("./entities/order-item.entity");
const update_order_status_dto_1 = require("./dto/update-order-status.dto");
const microservices_1 = require("@nestjs/microservices");
const microservices_2 = require("@nestjs/microservices");
let OrderService = OrderService_1 = class OrderService {
    orderRepository;
    orderItemRepository;
    dataSource;
    logger = new common_1.Logger(OrderService_1.name);
    catalogClient;
    discountClient;
    cartClient;
    paymentClient;
    constructor(orderRepository, orderItemRepository, dataSource) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.dataSource = dataSource;
        this.catalogClient = microservices_1.ClientProxyFactory.create({
            transport: microservices_1.Transport.REDIS,
            options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
        });
        this.discountClient = microservices_1.ClientProxyFactory.create({
            transport: microservices_1.Transport.REDIS,
            options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
        });
        this.cartClient = microservices_1.ClientProxyFactory.create({
            transport: microservices_1.Transport.REDIS,
            options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
        });
        this.paymentClient = microservices_1.ClientProxyFactory.create({
            transport: microservices_1.Transport.REDIS,
            options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
        });
    }
    async createOrder(data) {
        const { userId, shippingAddress, items, discountCode } = data;
        if (!items || items.length === 0) {
            throw new Error('No items to order');
        }
        const productVariants = [];
        for (const item of items) {
            try {
                const product = await Promise.race([
                    this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId }).toPromise(),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 5000))
                ]);
                console.log(`Catalog service returned for product ${item.productId}:`, product);
                if (!product || !product.isActive) {
                    throw new Error(`Product ${item.productId} not found or inactive`);
                }
                const variant = await Promise.race([
                    this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId }).toPromise(),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 5000))
                ]);
                if (!variant || !variant.isActive) {
                    throw new Error(`Variant ${item.variantId} not found or inactive`);
                }
                if (variant.productId !== item.productId) {
                    throw new Error(`Variant ${item.variantId} does not belong to product ${item.productId}`);
                }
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
            }
            catch (err) {
                console.error(`Failed to validate item ${item.productId}:${item.variantId}:`, err.message);
                if (err instanceof microservices_2.RpcException) {
                    throw err;
                }
                throw new microservices_2.RpcException(`Failed to validate item: ${err.message}`);
            }
        }
        let totalAmount = 0;
        const orderItems = [];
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
        let finalAmount = totalAmount;
        let discountApplied = null;
        let discountId = null;
        if (discountCode) {
            try {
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
                }
                else {
                    throw new Error(discountResult?.message || 'Invalid discount code');
                }
            }
            catch (err) {
                console.warn('Discount validation failed:', err.message);
                throw new microservices_2.RpcException(`Discount validation failed: ${err.message}`);
            }
        }
        let savedOrder;
        await this.dataSource.transaction(async (manager) => {
            const order = manager.create(order_entity_1.Order, {
                userId,
                totalAmount: totalAmount.toFixed(2),
                status: 'pending',
                paymentStatus: 'pending',
                discountCode: discountCode || undefined,
                finalAmount: finalAmount.toFixed(2),
                shippingAddress,
            });
            savedOrder = await manager.save(order_entity_1.Order, order);
            for (const item of orderItems) {
                await manager.save(order_item_entity_1.OrderItem, {
                    ...item,
                    orderId: savedOrder.id,
                });
            }
        });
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
            }
            catch (err) {
                console.warn('Failed to apply discount usage:', err.message);
            }
        }
        try {
            await Promise.race([
                this.cartClient.send('cart.clear', { userId }).toPromise(),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Cart service timeout')), 5000))
            ]);
        }
        catch (err) {
            console.warn('Cart clear failed:', err.message);
        }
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
    async listOrders(data) {
        const { userId, page = 1, limit = 10 } = data;
        const skip = (page - 1) * limit;
        const where = userId ? { userId, deletedAt: (0, typeorm_2.IsNull)() } : { deletedAt: (0, typeorm_2.IsNull)() };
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
    async getOrder(data) {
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
    async getEnrichedOrder(data) {
        try {
            const { orderId, userId } = data;
            const order = await this.orderRepository.findOne({ where: { id: orderId } });
            if (!order) {
                throw new microservices_2.RpcException('Order not found');
            }
            if (userId && order.userId !== userId) {
                throw new microservices_2.RpcException('Unauthorized');
            }
            const items = await this.orderItemRepository.find({ where: { orderId } });
            const enrichedItems = await Promise.all(items.map(async (item) => {
                try {
                    const product = await Promise.race([
                        this.catalogClient.send({ cmd: 'get-product' }, { productId: item.productId }).toPromise(),
                        new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 3000))
                    ]);
                    const variant = await Promise.race([
                        this.catalogClient.send({ cmd: 'get-product-variant' }, { variantId: item.variantId }).toPromise(),
                        new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 3000))
                    ]);
                    let attributes = {};
                    try {
                        attributes = await Promise.race([
                            this.catalogClient.send({ cmd: 'get-variant-attributes' }, { variantId: item.variantId }).toPromise(),
                            new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog service timeout')), 3000))
                        ]);
                    }
                    catch (attrErr) {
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
                }
                catch (err) {
                    console.warn(`Failed to enrich order item ${item.id}:`, err.message);
                    return {
                        ...item,
                        product: null,
                        variant: null,
                        attributes: {},
                        error: 'Failed to fetch product details'
                    };
                }
            }));
            return {
                order,
                items: enrichedItems,
            };
        }
        catch (err) {
            this.logger?.error?.('Failed to get enriched order:', err);
            throw new microservices_2.RpcException('Failed to load order details');
        }
    }
    async updateOrderStatus(data) {
        const { orderId, status } = data;
        const order = await this.orderRepository.findOne({ where: { id: orderId } });
        if (!order) {
            throw new Error('Order not found');
        }
        order.status = status;
        if (status === update_order_status_dto_1.OrderStatus.CANCELLED) {
            order.deletedAt = new Date();
        }
        await this.orderRepository.save(order);
        return { order };
    }
    async payOrder(data) {
        const { orderId, amount, method, transactionId, userId } = data;
        const order = await this.orderRepository.findOne({ where: { id: orderId } });
        if (!order) {
            throw new Error('Order not found');
        }
        const paymentResult = await this.paymentClient.send({ cmd: 'create-payment' }, {
            userId: userId || order.userId,
            orderId,
            amount,
            paymentMethod: method,
            paymentProvider: 'default',
        }).toPromise();
        if (paymentResult && paymentResult.status === 'paid') {
            order.paymentStatus = 'paid';
            await this.orderRepository.save(order);
        }
        return {
            order,
            payment: paymentResult,
        };
    }
    async refundOrder(data) {
        const { orderId, paymentId, amount, reason, userId } = data;
        const refundResult = await this.paymentClient.send({ cmd: 'refund-payment' }, {
            paymentId,
            amount,
            reason,
            userId,
        }).toPromise();
        return {
            refund: refundResult,
        };
    }
    async hasUserOrderedProduct(userId, productId) {
        const order = await this.orderRepository
            .createQueryBuilder('order')
            .leftJoin('order.items', 'item')
            .where('order.userId = :userId', { userId })
            .andWhere('item.productId = :productId', { productId })
            .andWhere('order.status IN (:...statuses)', { statuses: ['PAID', 'COMPLETED'] })
            .getOne();
        return !!order;
    }
    async getUserPurchasedProducts(userId) {
        const orders = await this.orderRepository.find({
            where: {
                userId,
                status: (0, typeorm_2.In)(['shipped', 'delivered']),
                deletedAt: (0, typeorm_2.IsNull)(),
            },
        });
        if (!orders.length)
            return { products: [] };
        const orderIds = orders.map(o => o.id);
        const items = await this.orderItemRepository.find({
            where: { orderId: (0, typeorm_2.In)(orderIds) },
        });
        const uniqueProductIds = Array.from(new Set(items.map(i => i.productId)));
        return { products: uniqueProductIds.map(productId => ({ productId })) };
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = OrderService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(order_item_entity_1.OrderItem)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], OrderService);
//# sourceMappingURL=order.service.js.map