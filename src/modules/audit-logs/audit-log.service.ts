import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { ResponseHelper } from '../../comon/helpers/response.helper';
import { QueryAuditLogDto } from './dto/query-audit-log.dto';

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly repo: Repository<AuditLog>,
  ) {}

  // Internal method to be called by other modules (not exposed in controller)
  async create(data: Partial<AuditLog>) {
    const entity = this.repo.create(data);
    return await this.repo.save(entity);
  }

  async findAll(query: QueryAuditLogDto) {
    const qb = this.repo.createQueryBuilder('audit')
      .leftJoinAndSelect('audit.user', 'user');

    if (query.user_id) {
      qb.andWhere('audit.user_id = :userId', { userId: query.user_id });
    }
    if (query.entity) {
      qb.andWhere('audit.entity = :entity', { entity: query.entity });
    }
    if (query.entity_id) {
      qb.andWhere('audit.entity_id = :entityId', { entityId: query.entity_id });
    }
    if (query.action) {
      qb.andWhere('audit.action = :action', { action: query.action });
    }
    if (query.date_from) {
      qb.andWhere('audit.created_at >= :dateFrom', { dateFrom: query.date_from });
    }
    if (query.date_to) {
      qb.andWhere('audit.created_at <= :dateTo', { dateTo: query.date_to });
    }

    qb.orderBy('audit.created_at', 'DESC');

    const logs = await qb.getMany();
    return ResponseHelper.success('Audit logs retrieved successfully', logs);
  }

  async findOne(id: string) {
    const entity = await this.repo.findOne({ where: { id } as any });
    if (!entity) {
      throw new NotFoundException(`AuditLog with id ${id} not found`);
    }
    return ResponseHelper.success('Audit log retrieved successfully', entity);
  }
}
