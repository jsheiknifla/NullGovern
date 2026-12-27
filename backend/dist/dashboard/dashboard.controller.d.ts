import { DashboardService } from './dashboard.service';
import type { AuthenticatedUser } from '../common/interfaces';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getSummary(user: AuthenticatedUser): Promise<{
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
}
