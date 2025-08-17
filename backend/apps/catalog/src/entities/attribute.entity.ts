import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('attributes')
export class Attribute {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;
} 