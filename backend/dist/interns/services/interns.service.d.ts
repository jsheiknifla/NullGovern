import { Repository } from 'typeorm';
import { Intern } from '../entities/intern.entity';
import { CreateInternDto, UpdateInternDto } from '../dto/intern.dto';
import { ActivityLogService } from '../../activity-log/activity-log.service';
export declare class InternsService {
    private readonly internRepo;
    private readonly activityLogService;
    constructor(internRepo: Repository<Intern>, activityLogService: ActivityLogService);
    create(tenantId: string, userId: string, dto: CreateInternDto): Promise<Intern>;
    findAll(tenantId: string): Promise<Intern[]>;
    findOne(id: string, tenantId: string): Promise<Intern>;
    update(id: string, tenantId: string, userId: string, dto: UpdateInternDto): Promise<Intern>;
    remove(id: string, tenantId: string, userId: string): Promise<void>;
    count(tenantId: string): Promise<number>;
    countActive(tenantId: string): Promise<number>;
    getDashboardStats(tenantId: string): Promise<{
        active: number;
        completed: number;
        pendingCertificates: number;
    }>;
}
