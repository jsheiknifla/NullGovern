import { Repository } from 'typeorm';
import { StatusDefinition } from './entities/status-definition.entity';
export declare class StatusService {
    private readonly statusRepo;
    constructor(statusRepo: Repository<StatusDefinition>);
    getStatusesForModule(tenantId: string, module: string): Promise<StatusDefinition[]>;
}
