import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('audit_logs')
export class AuditLog {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ required: false })
  @Column({ name: 'user_id', nullable: true })
  userId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ApiProperty()
  @Column()
  entity: string;

  @ApiProperty()
  @Column({ name: 'entity_id' })
  entityId: string;

  @ApiProperty()
  @Column()
  action: string;

  @ApiProperty({ required: false })
  @Column({ name: 'ip_address', nullable: true })
  ipAddress: string;

  @ApiProperty({ required: false })
  @Column({ name: 'browser_signature', type: 'text', nullable: true })
  browserSignature: string;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}