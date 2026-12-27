import { Repository, DataSource } from 'typeorm';
import { TeamMember } from '../entities/team-member.entity';
import { CreateTeamMemberDto, UpdateTeamMemberDto, TeamMemberQueryDto } from '../dto/team-member.dto';
import { ActivityLogService } from '../../activity-log/activity-log.service';
export declare class TeamMembersService {
    private readonly teamMemberRepo;
    private readonly activityLogService;
    private readonly dataSource;
    constructor(teamMemberRepo: Repository<TeamMember>, activityLogService: ActivityLogService, dataSource: DataSource);
    create(tenantId: string, userId: string, dto: CreateTeamMemberDto): Promise<TeamMember>;
    findAll(tenantId: string, query: TeamMemberQueryDto): Promise<{
        data: TeamMember[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string, tenantId: string): Promise<TeamMember>;
    update(id: string, tenantId: string, userId: string, dto: UpdateTeamMemberDto): Promise<TeamMember>;
    remove(id: string, tenantId: string, userId: string, userRoles: string[]): Promise<void>;
    hardDelete(id: string, tenantId: string): Promise<void>;
    uploadProfilePhoto(tenantId: string, memberId: string, file: any): Promise<TeamMember>;
    count(tenantId: string): Promise<number>;
    countAll(tenantId: string): Promise<number>;
    getDepartments(tenantId: string): Promise<string[]>;
}
