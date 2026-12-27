import { InternsService } from '../services/interns.service';
import { CreateInternDto, UpdateInternDto } from '../dto/intern.dto';
import type { AuthenticatedUser } from '../../common/interfaces';
export declare class InternsController {
    private readonly internsService;
    constructor(internsService: InternsService);
    create(user: AuthenticatedUser, dto: CreateInternDto): Promise<import("../entities/intern.entity").Intern>;
    getDashboardStats(user: AuthenticatedUser): Promise<{
        active: number;
        completed: number;
        pendingCertificates: number;
    }>;
    findAll(user: AuthenticatedUser): Promise<import("../entities/intern.entity").Intern[]>;
    findOne(id: string, user: AuthenticatedUser): Promise<import("../entities/intern.entity").Intern>;
    update(id: string, user: AuthenticatedUser, dto: UpdateInternDto): Promise<import("../entities/intern.entity").Intern>;
    remove(id: string, user: AuthenticatedUser): Promise<void>;
}
