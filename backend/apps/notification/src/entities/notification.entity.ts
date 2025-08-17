import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'bigint' })
  userId: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  eventType?: string;

  @Column({ type: 'json', nullable: true })
  payload?: any;

  @Column({ type: 'enum', enum: ['pending', 'sent', 'failed'] })
  status: 'pending' | 'sent' | 'failed';

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'sent_at', type: 'datetime', nullable: true })
  sentAt?: Date;
} 