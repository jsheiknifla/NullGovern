import { HealthCheckService, HttpHealthIndicator, HealthCheckResult } from '@nestjs/terminus';
export declare class HealthController {
    private health;
    private http;
    constructor(health: HealthCheckService, http: HttpHealthIndicator);
    healthCheck(): Promise<HealthCheckResult>;
}
