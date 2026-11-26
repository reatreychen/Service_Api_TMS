import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('pricing_plans')
export class PricingPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: '$0.00' })
  monthlyPrice: string;

  @Column({ default: '$0.00' })
  annualPrice: string;

  @Column({ default: 'Unlimited' })
  agentLimit: string;

  @Column({ default: '10 GB' })
  storageLimit: string;

  @Column({ default: 0 })
  subscriptions: number;

  @Column({ default: 'Active' })
  status: string;

  @Column({ default: 'Monthly' })
  billingCycle: string;

  @Column({ default: false })
  highlighted: boolean;

  @Column({ default: 'star' })
  icon: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
