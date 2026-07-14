import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ChatMessage } from '../../chat-messages/entities/chat-message.entity';

@Entity('chat_sessions')
export class ChatSession {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ name: 'customer_id' })
  customerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: User;

  @ApiProperty({ required: false })
  @Column({ name: 'agent_id', nullable: true })
  agentId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  @ApiProperty()
  @Column({ name: 'is_enterprise', default: false })
  isEnterprise: boolean;

  @ApiProperty()
  @CreateDateColumn({ name: 'started_at' })
  startedAt: Date;

  @ApiProperty({ required: false })
  @Column({ name: 'ended_at', type: 'timestamp', nullable: true })
  endedAt: Date;

  @OneToMany(() => ChatMessage, (message) => message.session)
  messages: ChatMessage[];
}