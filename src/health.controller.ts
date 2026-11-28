import { Controller, Get } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

/**
 * Lightweight liveness endpoints for container orchestrators (Back4App / SnapDeploy).
 */
@ApiExcludeController()
@Controller()
export class HealthController {
  @Get()
  root() {
    return { status: 'ok', service: 'tms-backend', docs: '/api/v1/docs' };
  }

  @Get('health')
  health() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('api/v1/health')
  apiHealth() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
