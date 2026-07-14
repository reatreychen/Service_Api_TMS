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
import {ReportExportFormat} from "../../../comon/enum";

@Entity('reports')
export class Report {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ name: 'generated_by' })
  generatedById: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'generated_by' })
  generatedBy: User;

  @ApiProperty()
  @Column({ name: 'report_type' })
  reportType: string;

  @ApiProperty({ enum: ReportExportFormat })
  @Column({ name: 'export_format', type: 'enum', enum: ReportExportFormat })
  exportFormat: ReportExportFormat;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}