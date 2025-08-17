import { OrderService } from './order.service';
export declare class OrderController {
    private readonly orderService;
    constructor(orderService: OrderService);
    createOrder(data: any): Promise<{
        order: import("./entities/order.entity").Order | null;
        items: import("./entities/order-item.entity").OrderItem[];
        discount: any;
    }>;
    listOrders(data: any): Promise<{
        data: import("./entities/order.entity").Order[];
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    }>;
    getOrder(data: any): Promise<{
        order: import("./entities/order.entity").Order;
        items: import("./entities/order-item.entity").OrderItem[];
    }>;
    getEnrichedOrder(data: any): Promise<{
        order: import("./entities/order.entity").Order;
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
    updateOrderStatus(data: any): Promise<{
        order: import("./entities/order.entity").Order;
    }>;
    payOrder(data: any): Promise<{
        order: import("./entities/order.entity").Order;
        payment: any;
    }>;
    refundOrder(data: any): Promise<{
        refund: any;
    }>;
    hasUserOrderedProduct(data: {
        userId: string;
        productId: string;
    }): Promise<boolean>;
    getUserPurchasedProducts(data: {
        userId: string;
    }): Promise<{
        products: {
            productId: string;
        }[];
    }>;
}
