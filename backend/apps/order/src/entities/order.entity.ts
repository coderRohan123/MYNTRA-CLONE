import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'bigint' })
  userId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalAmount: string;

  @Column({ type: 'enum', enum: ['pending', 'paid', 'shipped', 'cancelled'] })
  status: 'pending' | 'paid' | 'shipped' | 'cancelled';

  @Column({ type: 'enum', enum: ['pending', 'paid', 'failed'] })
  paymentStatus: 'pending' | 'paid' | 'failed';

  @Column({ type: 'varchar', length: 100, nullable: true })
  discountCode?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  finalAmount?: string;

  @Column({ type: 'json', name: 'shipping_address', nullable: true })
  shippingAddress?: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt?: Date;
} 