import { CartItem } from './cart-item.entity';
export declare class Cart {
    id: string;
    userId: string;
    items: CartItem[];
    createdAt: Date;
    updatedAt: Date;
}
