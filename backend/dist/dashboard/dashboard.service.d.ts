import { TeamMembersService } from '../team-members/services/team-members.service';
import { InternsService } from '../interns/services/interns.service';
import { TasksService } from '../tasks/services/tasks.service';
import { AuditsService } from '../audits/services/audits.service';
import { DocumentsService } from '../documents/documents.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
export declare class DashboardService {
    private readonly teamMembersService;
    private readonly internsService;
    private readonly tasksService;
    private readonly auditsService;
    private readonly documentsService;
    private readonly activityLogService;
    private readonly logger;
    constructor(teamMembersService: TeamMembersService, internsService: InternsService, tasksService: TasksService, auditsService: AuditsService, documentsService: DocumentsService, activityLogService: ActivityLogService);
    getSummary(tenantId: string): Promise<{
        stats: {
            teamMembers: number;
            activeInterns: number;
            completedInternships: number;
            pendingCertificates: number;
            documents: number;
            approvedDocuments: number;
            draftDocuments: number;
            activeAudits: number;
            pendingTasks: number;
            auditsPlanned: number;
            auditsInProgress: number;
            auditsCompleted: number;
            findingsOpen: number;
            totalAudits: number;
            openAudits: number;
            completedAudits: number;
            criticalFindings: number;
            upcomingAudits: number;
            overdueFindings: number;
        };
        recentActivities: import("../activity-log/entities/activity-log.entity").ActivityLog[];
        upcomingDeadlines: {
            id: string;
            title: string;
            type: string;
            date: string;
            priority: string;
        }[];
    }>;
    private seedIfEmpty;
}
