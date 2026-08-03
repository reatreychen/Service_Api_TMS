import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResourceItem } from './entities/resource.entity';
import { ResourcesController } from './resource.controller';
import { ResourcesService } from './resource.service';

@Module({
  imports: [TypeOrmModule.forFeature([ResourceItem])],
  controllers: [ResourcesController],
  providers: [ResourcesService],
  exports: [ResourcesService],
})
export class ResourcesModule {}
