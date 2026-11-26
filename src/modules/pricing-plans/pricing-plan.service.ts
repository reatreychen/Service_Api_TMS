import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PricingPlan } from './entities/pricing-plan.entity';
import { CreatePricingPlanDto } from './dto/create-pricing-plan.dto';
import { UpdatePricingPlanDto } from './dto/update-pricing-plan.dto';
import { ResponseHelper } from '../../comon/helpers/response.helper';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';

@Injectable()
export class PricingPlanService implements OnModuleInit {
  constructor(
    @InjectRepository(PricingPlan)
    private readonly repo: Repository<PricingPlan>,
  ) {}

  async onModuleInit() {
    if (process.env.SKIP_SEED_ON_BOOT === 'true') {
      return;
    }
    try {
      const count = await this.repo.count();
      if (count === 0) {
        const initialPlans = [
          {
            name: 'Starter',
            description: 'Up to 5 agents',
            monthlyPrice: '$49.00',
            annualPrice: '$490.00',
            agentLimit: '5 agents',
            storageLimit: '100 GB',
            subscriptions: 1284,
            status: 'Active',
            billingCycle: 'Monthly',
            highlighted: false,
            icon: 'rocket_launch',
          },
          {
            name: 'Professional',
            description: 'Up to 50 agents',
            monthlyPrice: '$199.00',
            annualPrice: '$1,990.00',
            agentLimit: '50 agents',
            storageLimit: '500 GB',
            subscriptions: 4892,
            status: 'Active',
            billingCycle: 'Monthly',
            highlighted: true,
            icon: 'workspace_premium',
          },
          {
            name: 'Enterprise Plan',
            description: 'Unlimited scale & compliance',
            monthlyPrice: '$499.00',
            annualPrice: '$4,990.00',
            agentLimit: 'Unlimited',
            storageLimit: '2 TB',
            subscriptions: 812,
            status: 'Active',
            billingCycle: 'Annual',
            highlighted: false,
            icon: 'domain',
          },
        ];
        for (const plan of initialPlans) {
          await this.repo.save(this.repo.create(plan));
        }
      }
    } catch (err) {
      console.error('Failed pricing plan seed check:', err);
    }
  }

  async findAll(): Promise<ApiResponse<PricingPlan[]>> {
    const plans = await this.repo.find({ order: { createdAt: 'ASC' } });
    return ResponseHelper.success('Pricing plans fetched successfully', plans);
  }

  async findOne(id: string): Promise<ApiResponse<PricingPlan>> {
    const plan = await this.repo.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException(`Pricing plan with ID "${id}" not found`);
    }
    return ResponseHelper.success('Pricing plan fetched successfully', plan);
  }

  async create(dto: CreatePricingPlanDto): Promise<ApiResponse<PricingPlan>> {
    const plan = this.repo.create(dto);
    const saved = await this.repo.save(plan);
    return ResponseHelper.success('Pricing plan created successfully', saved);
  }

  async update(id: string, dto: UpdatePricingPlanDto): Promise<ApiResponse<PricingPlan>> {
    const plan = await this.repo.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException(`Pricing plan with ID "${id}" not found`);
    }
    Object.assign(plan, dto);
    const updated = await this.repo.save(plan);
    return ResponseHelper.success('Pricing plan updated successfully', updated);
  }

  async remove(id: string): Promise<ApiResponse<null>> {
    const plan = await this.repo.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException(`Pricing plan with ID "${id}" not found`);
    }
    await this.repo.remove(plan);
    return ResponseHelper.success('Pricing plan deleted successfully', null);
  }
}
