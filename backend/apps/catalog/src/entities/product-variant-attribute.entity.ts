import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('product_variant_attributes')
export class ProductVariantAttribute {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'bigint' })
  variantId: string;

  @Column({ type: 'bigint' })
  attributeId: string;

  @Column({ type: 'bigint' })
  attributeValueId: string;
} 