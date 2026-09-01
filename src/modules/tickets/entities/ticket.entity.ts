import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Category } from '../../categories/entities/category.entity';
import { TicketComment } from '../../ticket-comments/entities/ticket-comment.entity';
import { TicketLog } from '../../ticket-logs/entities/ticket-log.entity';
import { TicketAssignment } from '../../ticket-assignments/entities/ticket-assignment.entity';
import { TicketAttachment } from '../../ticket-attachments/entities/ticket-attachment.entity';
import {TicketPriority, TicketStatus} from "../../../comon/enum";

@Entity('tickets')
export class Ticket {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ name: 'ticket_number', unique: true })
  ticketNumber: string;

  @ApiProperty()
  @Column({ name: 'customer_id' })
  customerId: string;

  @ApiProperty({ type: () => User, required: false })
  @ManyToOne(() => User, (user) => user.ticketsCreated, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: User;

  @ApiProperty({ required: false })
  @Column({ name: 'assigned_agent_id', nullable: true })
  assignedAgentId: string;

  @ApiProperty({ type: () => User, required: false })
  @ManyToOne(() => User, (user) => user.ticketsAssigned, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'assigned_agent_id' })
  assignedAgent: User;

  @ApiProperty({ required: false })
  @Column({ name: 'category_id', nullable: true })
  categoryId: string;

  @ApiProperty({ type: () => Category, required: false })
  @ManyToOne(() => Category, (category) => category.tickets, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @ApiProperty({ enum: TicketPriority })
  @Column({ type: 'enum', enum: TicketPriority })
  priority: TicketPriority;

  @ApiProperty({ enum: TicketStatus })
  @Column({ type: 'enum', enum: TicketStatus, default: TicketStatus.OPEN })
  status: TicketStatus;

  @ApiProperty()
  @Column()
  subject: string;

  @ApiProperty({ required: false })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ required: false })
  @Column({ name: 'sla_due_at', type: 'timestamp', nullable: true })
  slaDueAt: Date;

  @ApiProperty({ required: false })
  @Column({ name: 'first_response_at', type: 'timestamp', nullable: true })
  firstResponseAt: Date;

  @ApiProperty({ required: false })
  @Column({ name: 'resolved_at', type: 'timestamp', nullable: true })
  resolvedAt: Date;

  @ApiProperty({ required: false })
  @Column({ name: 'closed_at', type: 'timestamp', nullable: true })
  closedAt: Date;

  @ApiProperty({ required: false })
  @Column({ type: 'int', nullable: true })
  rating: number;

  @ApiProperty({ required: false })
  @Column({ name: 'rating_feedback', type: 'text', nullable: true })
  ratingFeedback: string;

  @ApiProperty({ required: false })
  @Column({ name: 'rated_at', type: 'timestamp', nullable: true })
  ratedAt: Date;

  @OneToMany(() => TicketComment, (comment) => comment.ticket)
  comments: TicketComment[];

  @OneToMany(() => TicketLog, (log) => log.ticket)
  logs: TicketLog[];

  @OneToMany(() => TicketAssignment, (assignment) => assignment.ticket)
  assignments: TicketAssignment[];

  @OneToMany(() => TicketAttachment, (attachment) => attachment.ticket)
  attachments: TicketAttachment[];

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}