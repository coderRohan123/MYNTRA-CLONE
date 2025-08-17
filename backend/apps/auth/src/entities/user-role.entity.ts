import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

// Previous UserRole entity (commented out for reference)

@Entity('user_roles')
export class UserRole {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'bigint' })
  userId: string;

  @Column({ type: 'bigint' })
  roleId: string;
}


// EmpUserRole entity for real-world user-role tables (with recStatus, no recSeq)
