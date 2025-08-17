import { Cart } from './cart.entity';
export declare class CartItem {
    id: string;
    cartId: string;
    cart: Cart;
    productId: string;
    variantId: string;
    quantity: number;
    unitPrice?: string;
    variantSku?: string;
    createdAt: Date;
    updatedAt: Date;
}
