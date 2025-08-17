import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('wishlist_items')
export class WishlistItem {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'bigint' })
  wishlistId: string;

  @Column({ type: 'bigint' })
  productId: string;

  @Column({ type: 'bigint', nullable: true })
  variantId?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
} 