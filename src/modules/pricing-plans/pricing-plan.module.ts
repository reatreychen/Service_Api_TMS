import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PricingPlan } from './entities/pricing-plan.entity';
import { PricingPlanService } from './pricing-plan.service';
import { PricingPlanController } from './pricing-plan.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PricingPlan])],
  controllers: [PricingPlanController],
  providers: [PricingPlanService],
  exports: [PricingPlanService],
})
export class PricingPlanModule {}
