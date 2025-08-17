import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('attribute_values')
export class AttributeValue {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'bigint' })
  attributeId: string;

  @Column({ type: 'varchar', length: 100 })
  value: string;
} 