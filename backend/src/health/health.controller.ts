import { Controller, Get } from '@nestjs/common';
import { HealthCheckService, HttpHealthIndicator, HealthCheckResult } from '@nestjs/terminus';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private http: HttpHealthIndicator,
  ) {}

  @Get()
  healthCheck(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.http.pingCheck('api', `${process.env.FRONTEND_URL || 'http://localhost:3000'}`),
    ]);
  }
}
