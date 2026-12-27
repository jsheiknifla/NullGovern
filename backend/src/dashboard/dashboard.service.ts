import { Injectable, Logger } from '@nestjs/common';
import { TeamMembersService } from '../team-members/services/team-members.service';
import { InternsService } from '../interns/services/interns.service';
import { TasksService } from '../tasks/services/tasks.service';
import { AuditsService } from '../audits/services/audits.service';
import { AuditStatus } from '../audits/entities/audit.entity';
import { DocumentsService } from '../documents/documents.service';
import { ActivityLogService } from '../activity-log/activity-log.service';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(
    private readonly teamMembersService: TeamMembersService,
    private readonly internsService: InternsService,
    private readonly tasksService: TasksService,
    private readonly auditsService: AuditsService,
    private readonly documentsService: DocumentsService,
    private readonly activityLogService: ActivityLogService,
  ) {}

  async getSummary(tenantId: string) {
    // Check and seed sample data if empty
    await this.seedIfEmpty(tenantId);

    // 1. Count stats via services
    const teamMembersCount = await this.teamMembersService.count(tenantId);
    const activeInternsCount = await this.internsService.countActive(tenantId);
    const documentsCount = await this.documentsService.count(tenantId);
    const activeAuditsCount = await this.auditsService.countActive(tenantId);
    const pendingTasksCount = await this.tasksService.countPending(tenantId);
    
    // Additional Document counts
    const docStats = await this.documentsService.getDashboardStats(tenantId);
    const approvedDocuments = docStats.approved;
    const draftDocuments = docStats.draft;

    // Additional Intern counts
    const internStats = await this.internsService.getDashboardStats(tenantId);
    const completedInternships = internStats.completed;
    const pendingCertificates = internStats.pendingCertificates;

    // 2. Recent activities from ActivityLogService
    const recentActivities = await this.activityLogService.getRecentLogs(tenantId, 8);

    // 3. Upcoming Events widget aggregation
    const tasks = await this.tasksService.findAll(tenantId);
    const audits = await this.auditsService.findAll_legacy(tenantId);

    const pendingTasks = tasks.filter((t) => t.status !== 'completed');
    const pendingAudits = audits.filter((a) => a.status !== 'Completed');

    const mockMeetings = [
      {
        id: 'meeting-1',
        title: 'Q3 GRC Alignment Meeting',
        type: 'meeting',
        date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
        priority: 'high',
      },
    ];

    const mockBootcamps = [
      {
        id: 'bootcamp-1',
        title: 'Information Security Bootcamp',
        type: 'bootcamp',
        date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        priority: 'low',
      },
    ];

    const upcomingDeadlines = [
      ...pendingTasks.map((t) => ({
        id: t.id,
        title: t.title,
        type: 'task' as const,
        date: t.dueDate ? new Date(t.dueDate).toISOString() : new Date().toISOString(),
        priority: t.priority,
      })),
      ...pendingAudits.map((a) => ({
        id: a.id,
        title: a.title,
        type: 'audit' as const,
        date: a.startDate ? new Date(a.startDate).toISOString() : new Date().toISOString(),
        priority: a.priority?.toLowerCase() || 'medium',
      })),
      ...mockMeetings,
      ...mockBootcamps,
    ]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);

    // 4. Audit-specific dashboard stats
    const auditStats = await this.auditsService.getDashboardStats(tenantId);
    const auditsPlanned = audits.filter(
      (a) => a.status === AuditStatus.PLANNED || a.status === AuditStatus.SCHEDULED,
    ).length;
    const auditsInProgress = audits.filter((a) => a.status === AuditStatus.IN_PROGRESS).length;

    return {
      stats: {
        teamMembers: teamMembersCount,
        activeInterns: activeInternsCount,
        completedInternships,
        pendingCertificates,
        documents: documentsCount,
        approvedDocuments,
        draftDocuments,
        activeAudits: activeAuditsCount,
        pendingTasks: pendingTasksCount,
        // Fields expected by Dashboard UI cards
        auditsPlanned,
        auditsInProgress,
        auditsCompleted: auditStats.completedAudits,
        findingsOpen: auditStats.criticalFindings + auditStats.overdueFindings,
        // Audit module stats
        totalAudits: auditStats.totalAudits,
        openAudits: auditStats.openAudits,
        completedAudits: auditStats.completedAudits,
        criticalFindings: auditStats.criticalFindings,
        upcomingAudits: auditStats.upcomingAudits,
        overdueFindings: auditStats.overdueFindings,
      },
      recentActivities,
      upcomingDeadlines,
    };
  }

  private async seedIfEmpty(tenantId: string) {
    const dummyUser = '00000000-0000-0000-0000-000000000000';

    try {
      // 1. Seed Team Members if empty
      const memberCount = await this.teamMembersService.count(tenantId);
      if (memberCount === 0) {
        await this.teamMembersService.create(tenantId, dummyUser, {
          firstName: 'Alice',
          lastName: 'Smith',
          email: 'alice.smith@nullgrids.com',
          position: 'Security Director',
          department: 'Compliance',
          isActive: true,
        });
        await this.teamMembersService.create(tenantId, dummyUser, {
          firstName: 'Bob',
          lastName: 'Jones',
          email: 'bob.jones@nullgrids.com',
          position: 'Lead Auditor',
          department: 'Audit',
          isActive: true,
        });
      }
    } catch (err) {
      this.logger.warn(`Skipping team member seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
    }

    try {
      // 2. Seed Interns if empty
      const internCount = await this.internsService.count(tenantId);
      if (internCount === 0) {
        await this.internsService.create(tenantId, dummyUser, {
          internName: 'Sarah Jenkins',
          email: 'sarah.j@nullgrids.com',
          department: 'Engineering',
          mentor: 'Marcus Chen',
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          internshipStatus: 'active' as any,
        });
        await this.internsService.create(tenantId, dummyUser, {
          internName: 'Marcus Chen',
          email: 'marcus.c@nullgrids.com',
          department: 'Engineering',
          mentor: 'Alice Smith',
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          internshipStatus: 'active' as any,
        });
      }
    } catch (err) {
      this.logger.warn(`Skipping intern seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
    }

    try {
      // 3. Seed Audits if empty
      const auditCount = await this.auditsService.count(tenantId);
      if (auditCount === 0) {
        await this.auditsService.create(tenantId, dummyUser, {
          title: 'SOC2 Type II Readiness Assessment',
          description: 'Evaluating internal security postures against SOC2 Trust Service Criteria.',
          scope: 'Production infrastructure, IAM controls, CI/CD pipeline, and employee onboarding.',
          startDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
          status: AuditStatus.SCHEDULED,
        });
        await this.auditsService.create(tenantId, dummyUser, {
          title: 'GDPR Data Processing Audit',
          description: 'Annual audit covering user data flow mapping and consent tracking logs.',
          scope: 'Frontend consent banners, cookie tracking backend, user deletion queues.',
          startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          status: AuditStatus.SCHEDULED,
        });
      }
    } catch (err) {
      this.logger.warn(`Skipping audit seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
    }

    try {
      // 4. Seed Tasks if empty
      const taskCount = await this.tasksService.count(tenantId);
      if (taskCount === 0) {
        await this.tasksService.create(tenantId, dummyUser, {
          title: 'Review production database firewall policy rules',
          description: 'Ensure only whitelisted application subnets can access DB port 5432.',
          priority: 'high',
          status: 'pending',
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        });
        await this.tasksService.create(tenantId, dummyUser, {
          title: 'Upload Q3 Security Awareness Training completion certificate',
          description: 'Document training logs for all onboarding active interns.',
          priority: 'low',
          status: 'pending',
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        });
      }
    } catch (err) {
      this.logger.warn(`Skipping task seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
    }

    try {
      // 5. Seed Documents if empty
      const docCount = await this.documentsService.count(tenantId);
      if (docCount === 0) {
        await this.documentsService.create(tenantId, dummyUser, {
          title: 'NullGrids Internal Information Security Policy',
          description: 'Core policy defining access control, device security, and network restrictions.',
          documentType: 'policy' as any,
          category: 'Security',
          department: 'IT',
          confidentialityLevel: 'internal' as any,
        });
        await this.documentsService.create(tenantId, dummyUser, {
          title: 'NullGrids Data Handling & Processing SOP',
          description: 'Standard operating procedure for data minimization and encryption standards.',
          documentType: 'sop' as any,
          category: 'Compliance',
          department: 'Legal',
          confidentialityLevel: 'confidential' as any,
        });
      }
    } catch (err) {
      this.logger.warn(`Skipping document seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}
