import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from 'typeorm';

export enum EntityType {
  PRODUCT = 'product',
  CATEGORY = 'category',
  USER = 'user',
  VARIANT = 'variant',
}

@Entity()
@Index(['entityType', 'entityId'])
export class Image {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: EntityType,
  })
  entityType: EntityType;

  @Column()
  entityId: string;

  @Column()
  url: string;

  @Column()
  s3Key: string;

  @Column({ nullable: true })
  altText?: string;

  @Column({ nullable: true })
  caption?: string;

  @Column({ default: false })
  isPrimary: boolean;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
} 