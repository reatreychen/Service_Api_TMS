import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Department } from '../../departments/entities/department.entity';
import { Role } from '../../roles/entities/role.entity';
import { Ticket } from '../../tickets/entities/ticket.entity';

@Entity('users')
export class User {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ name: 'full_name' })
  fullName: string;

  @ApiProperty()
  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'text', nullable: true })
  passwordHash: string | null;

  @Column({ name: 'google_id', nullable: true, unique: true })
  googleId: string ;

  @ApiProperty({ required: false })
  @Column({ name: 'profile_image', type: 'text', nullable: true })
  profileImage: string;

  @ApiProperty({ required: false })
  @Column({ type: 'text', nullable: true })
  bio: string;

  @ApiProperty({ required: false })
  @Column({ name: 'job_title', nullable: true })
  jobTitle: string;

  @ApiProperty({ required: false })
  @Column({ name: 'department_id', nullable: true })
  departmentId: string;

  @ApiProperty({ type: () => Department, required: false })
  @ManyToOne(() => Department, (department) => department.users, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @ApiProperty({ required: false })
  @Column({ name: 'role_id', nullable: true })
  roleId: string;

  @ApiProperty({ type: () => Role, required: false })
  @ManyToOne(() => Role, (role) => role.users, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ApiProperty()
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @ApiProperty()
  @Column({ name: 'mfa_enabled', default: false })
  mfaEnabled: boolean;

  @ApiProperty()
  @Column({ name: 'failed_login_attempts', type: 'int', default: 0 })
  failedLoginAttempts: number;

  @ApiProperty()
  @Column({ name: 'account_locked', default: false })
  accountLocked: boolean;

  @OneToMany(() => Ticket, (ticket) => ticket.customer)
  ticketsCreated: Ticket[];

  @OneToMany(() => Ticket, (ticket) => ticket.assignedAgent)
  ticketsAssigned: Ticket[];

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}