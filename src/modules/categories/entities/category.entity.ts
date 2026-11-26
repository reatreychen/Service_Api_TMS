import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Department } from '../../departments/entities/department.entity';
import { Ticket } from '../../tickets/entities/ticket.entity';

@Entity('categories')
export class Category {
  @ApiProperty({ example: 'b3f1c9a0-2e34-4d3f-9b0a-1234567890ab' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Billing Issues' })
  @Column({ type: 'varchar' })
  name: string;

  @ApiProperty({ example: 'b3f1c9a0-2e34-4d3f-9b0a-1234567890ab', required: false })
  @Column({ type: 'uuid', name: 'department_id', nullable: true })
  department_id: string | null;

  @ApiProperty({ type: () => Department, required: false })
  @ManyToOne(() => Department, (department) => department.categories, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'department_id' })
  department?: Department | null;

  @ApiProperty({ type: () => Ticket, isArray: true, required: false })
  @OneToMany(() => Ticket, (ticket) => ticket.category)
  tickets: Ticket[];
}