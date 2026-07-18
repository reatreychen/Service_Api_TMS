import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiOkResponse, ApiParam } from '@nestjs/swagger';
import { AuditLogService } from './audit-log.service';
import { QueryAuditLogDto } from './dto/query-audit-log.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RequirePermissions } from '../auth/guards/require-permission.guard';
import { PermissionsGuard } from '../auth/guards/Permissions.guard';
import { AuditLog } from './entities/audit-log.entity';

@ApiTags('audit-logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('audit-logs')
export class AuditLogController {
  constructor(private readonly service: AuditLogService) {}

  @Get()
  @RequirePermissions('audit.view')
  @ApiOperation({ summary: 'List and filter audit logs' })
  @ApiOkResponse({ description: 'List of audit logs', type: [AuditLog] })
  findAll(@Query() query: QueryAuditLogDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('audit.view')
  @ApiOperation({ summary: 'Get a specific audit log detail' })
  @ApiParam({ name: 'id', description: 'Audit Log ID (UUID)' })
  @ApiOkResponse({ description: 'Audit log details', type: AuditLog })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
