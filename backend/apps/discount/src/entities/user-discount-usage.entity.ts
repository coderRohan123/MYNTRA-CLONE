import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('user_discount_usages')
export class UserDiscountUsage {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'bigint' })
  userId: string;

  @Column({ type: 'bigint' })
  discountId: string;

  @Column({ type: 'int', default: 0 })
  usageCount: number;
} 