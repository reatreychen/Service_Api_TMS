import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('resources')
export class ResourceItem {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1234567890ab' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: '2024 Market Outlook: Logistics & TMS' })
  @Column({ type: 'varchar' })
  title: string;

  @ApiProperty({ example: 'Whitepaper • 4.2 MB' })
  @Column({ type: 'varchar', default: 'Document • PDF' })
  subtitle: string;

  @ApiProperty({ example: 'Whitepaper' })
  @Column({ type: 'varchar', default: 'Whitepaper' })
  type: string;

  @ApiProperty({ example: 'Published' })
  @Column({ type: 'varchar', default: 'Draft' })
  status: string;

  @ApiProperty({ example: 'Oct 12, 2023' })
  @Column({ type: 'varchar', default: '' })
  dateAdded: string;

  @ApiProperty({ example: '1.2k' })
  @Column({ type: 'varchar', default: '--' })
  downloads: string;

  @ApiProperty({ example: '4.5k' })
  @Column({ type: 'varchar', default: '--' })
  views: string;

  @ApiProperty({ example: 'In-depth analysis of supply chain automation and TMS adoption in 2024.' })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({ example: '2023-11-01' })
  @Column({ type: 'varchar', nullable: true })
  scheduleDate?: string;

  @ApiProperty({ example: '09:00 AM' })
  @Column({ type: 'varchar', nullable: true })
  scheduleTime?: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/demo/image/upload/sample.pdf' })
  @Column({ type: 'text', nullable: true })
  fileUrl?: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/demo/image/upload/sample.jpg' })
  @Column({ type: 'text', nullable: true })
  thumbnailUrl?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
