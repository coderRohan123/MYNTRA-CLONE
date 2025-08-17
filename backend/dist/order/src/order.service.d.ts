import { Repository, DataSource } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto, ListOrdersDto, PayOrderDto, RequestRefundDto } from './dto';
import { OrderStatus } from './dto/update-order-status.dto';
export declare class OrderService {
    private readonly orderRepository;
    private readonly orderItemRepository;
    private readonly dataSource;
    private readonly logger;
    private catalogClient;
    private discountClient;
    private cartClient;
    private paymentClient;
    constructor(orderRepository: Repository<Order>, orderItemRepository: Repository<OrderItem>, dataSource: DataSource);
    createOrder(data: CreateOrderDto): Promise<{
        order: Order | null;
        items: OrderItem[];
        discount: any;
    }>;
    listOrders(data: ListOrdersDto): Promise<{
        data: Order[];
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    }>;
    getOrder(data: {
        orderId: string;
        userId?: string;
    }): Promise<{
        order: Order;
        items: OrderItem[];
    }>;
    getEnrichedOrder(data: {
        orderId: string;
        userId?: string;
    }): Promise<{
        order: Order;
        items: ({
            product: {
                id: any;
                name: any;
                description: any;
                basePrice: any;
                slug: any;
            } | null;
            variant: {
                id: any;
                sku: any;
                price: any;
                stockQuantity: any;
            } | null;
            attributes: {};
            id: string;
            orderId: string;
            productId: string;
            variantId: string;
            quantity: number;
            unitPrice: string;
            totalPrice: string;
        } | {
            product: null;
            variant: null;
            attributes: {};
            error: string;
            id: string;
            orderId: string;
            productId: string;
            variantId: string;
            quantity: number;
            unitPrice: string;
            totalPrice: string;
        })[];
    }>;
    updateOrderStatus(data: {
        orderId: string;
        status: OrderStatus;
    }): Promise<{
        order: Order;
    }>;
    payOrder(data: PayOrderDto): Promise<{
        order: Order;
        payment: any;
    }>;
    refundOrder(data: RequestRefundDto): Promise<{
        refund: any;
    }>;
    hasUserOrderedProduct(userId: string, productId: string): Promise<boolean>;
    getUserPurchasedProducts(userId: string): Promise<{
        products: {
            productId: string;
        }[];
    }>;
}
