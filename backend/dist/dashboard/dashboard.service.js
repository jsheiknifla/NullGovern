"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var DashboardService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const team_members_service_1 = require("../team-members/services/team-members.service");
const interns_service_1 = require("../interns/services/interns.service");
const tasks_service_1 = require("../tasks/services/tasks.service");
const audits_service_1 = require("../audits/services/audits.service");
const audit_entity_1 = require("../audits/entities/audit.entity");
const documents_service_1 = require("../documents/documents.service");
const activity_log_service_1 = require("../activity-log/activity-log.service");
let DashboardService = DashboardService_1 = class DashboardService {
    teamMembersService;
    internsService;
    tasksService;
    auditsService;
    documentsService;
    activityLogService;
    logger = new common_1.Logger(DashboardService_1.name);
    constructor(teamMembersService, internsService, tasksService, auditsService, documentsService, activityLogService) {
        this.teamMembersService = teamMembersService;
        this.internsService = internsService;
        this.tasksService = tasksService;
        this.auditsService = auditsService;
        this.documentsService = documentsService;
        this.activityLogService = activityLogService;
    }
    async getSummary(tenantId) {
        await this.seedIfEmpty(tenantId);
        const teamMembersCount = await this.teamMembersService.count(tenantId);
        const activeInternsCount = await this.internsService.countActive(tenantId);
        const documentsCount = await this.documentsService.count(tenantId);
        const activeAuditsCount = await this.auditsService.countActive(tenantId);
        const pendingTasksCount = await this.tasksService.countPending(tenantId);
        const docStats = await this.documentsService.getDashboardStats(tenantId);
        const approvedDocuments = docStats.approved;
        const draftDocuments = docStats.draft;
        const internStats = await this.internsService.getDashboardStats(tenantId);
        const completedInternships = internStats.completed;
        const pendingCertificates = internStats.pendingCertificates;
        const recentActivities = await this.activityLogService.getRecentLogs(tenantId, 8);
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
                type: 'task',
                date: t.dueDate ? new Date(t.dueDate).toISOString() : new Date().toISOString(),
                priority: t.priority,
            })),
            ...pendingAudits.map((a) => ({
                id: a.id,
                title: a.title,
                type: 'audit',
                date: a.startDate ? new Date(a.startDate).toISOString() : new Date().toISOString(),
                priority: a.priority?.toLowerCase() || 'medium',
            })),
            ...mockMeetings,
            ...mockBootcamps,
        ]
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, 5);
        const auditStats = await this.auditsService.getDashboardStats(tenantId);
        const auditsPlanned = audits.filter((a) => a.status === audit_entity_1.AuditStatus.PLANNED || a.status === audit_entity_1.AuditStatus.SCHEDULED).length;
        const auditsInProgress = audits.filter((a) => a.status === audit_entity_1.AuditStatus.IN_PROGRESS).length;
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
                auditsPlanned,
                auditsInProgress,
                auditsCompleted: auditStats.completedAudits,
                findingsOpen: auditStats.criticalFindings + auditStats.overdueFindings,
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
    async seedIfEmpty(tenantId) {
        const dummyUser = '00000000-0000-0000-0000-000000000000';
        try {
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
        }
        catch (err) {
            this.logger.warn(`Skipping team member seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
        }
        try {
            const internCount = await this.internsService.count(tenantId);
            if (internCount === 0) {
                await this.internsService.create(tenantId, dummyUser, {
                    internName: 'Sarah Jenkins',
                    email: 'sarah.j@nullgrids.com',
                    department: 'Engineering',
                    mentor: 'Marcus Chen',
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    internshipStatus: 'active',
                });
                await this.internsService.create(tenantId, dummyUser, {
                    internName: 'Marcus Chen',
                    email: 'marcus.c@nullgrids.com',
                    department: 'Engineering',
                    mentor: 'Alice Smith',
                    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    internshipStatus: 'active',
                });
            }
        }
        catch (err) {
            this.logger.warn(`Skipping intern seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
        }
        try {
            const auditCount = await this.auditsService.count(tenantId);
            if (auditCount === 0) {
                await this.auditsService.create(tenantId, dummyUser, {
                    title: 'SOC2 Type II Readiness Assessment',
                    description: 'Evaluating internal security postures against SOC2 Trust Service Criteria.',
                    scope: 'Production infrastructure, IAM controls, CI/CD pipeline, and employee onboarding.',
                    startDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
                    status: audit_entity_1.AuditStatus.SCHEDULED,
                });
                await this.auditsService.create(tenantId, dummyUser, {
                    title: 'GDPR Data Processing Audit',
                    description: 'Annual audit covering user data flow mapping and consent tracking logs.',
                    scope: 'Frontend consent banners, cookie tracking backend, user deletion queues.',
                    startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                    status: audit_entity_1.AuditStatus.SCHEDULED,
                });
            }
        }
        catch (err) {
            this.logger.warn(`Skipping audit seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
        }
        try {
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
        }
        catch (err) {
            this.logger.warn(`Skipping task seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
        }
        try {
            const docCount = await this.documentsService.count(tenantId);
            if (docCount === 0) {
                await this.documentsService.create(tenantId, dummyUser, {
                    title: 'NullGrids Internal Information Security Policy',
                    description: 'Core policy defining access control, device security, and network restrictions.',
                    documentType: 'policy',
                    category: 'Security',
                    department: 'IT',
                    confidentialityLevel: 'internal',
                });
                await this.documentsService.create(tenantId, dummyUser, {
                    title: 'NullGrids Data Handling & Processing SOP',
                    description: 'Standard operating procedure for data minimization and encryption standards.',
                    documentType: 'sop',
                    category: 'Compliance',
                    department: 'Legal',
                    confidentialityLevel: 'confidential',
                });
            }
        }
        catch (err) {
            this.logger.warn(`Skipping document seed for tenant ${tenantId}: ${err instanceof Error ? err.message : String(err)}`);
        }
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = DashboardService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [team_members_service_1.TeamMembersService,
        interns_service_1.InternsService,
        tasks_service_1.TasksService,
        audits_service_1.AuditsService,
        documents_service_1.DocumentsService,
        activity_log_service_1.ActivityLogService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map