import { TeamMembersService } from '../services/team-members.service';
import { CreateTeamMemberDto, UpdateTeamMemberDto, TeamMemberQueryDto } from '../dto/team-member.dto';
import type { AuthenticatedUser } from '../../common/interfaces';
export declare class TeamMembersController {
    private readonly teamMembersService;
    constructor(teamMembersService: TeamMembersService);
    create(user: AuthenticatedUser, dto: CreateTeamMemberDto): Promise<import("../entities/team-member.entity").TeamMember>;
    findAll(user: AuthenticatedUser, query: TeamMemberQueryDto): Promise<{
        data: import("../entities/team-member.entity").TeamMember[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getDepartments(user: AuthenticatedUser): Promise<string[]>;
    findOne(id: string, user: AuthenticatedUser): Promise<import("../entities/team-member.entity").TeamMember>;
    update(id: string, user: AuthenticatedUser, dto: UpdateTeamMemberDto): Promise<import("../entities/team-member.entity").TeamMember>;
    remove(id: string, user: AuthenticatedUser): Promise<void>;
    hardDelete(id: string, user: AuthenticatedUser): Promise<void>;
    uploadProfilePhoto(id: string, file: any, user: AuthenticatedUser): Promise<import("../entities/team-member.entity").TeamMember>;
    getDashboardCount(user: AuthenticatedUser): Promise<number>;
}
