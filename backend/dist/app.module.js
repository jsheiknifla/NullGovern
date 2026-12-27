"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const organizations_module_1 = require("./organizations/organizations.module");
const rbac_module_1 = require("./rbac/rbac.module");
const settings_module_1 = require("./settings/settings.module");
const activity_log_module_1 = require("./activity-log/activity-log.module");
const numbering_module_1 = require("./numbering/numbering.module");
const status_module_1 = require("./status/status.module");
const notifications_module_1 = require("./notifications/notifications.module");
const search_module_1 = require("./search/search.module");
const workflow_module_1 = require("./workflow/workflow.module");
const approval_module_1 = require("./approval/approval.module");
const file_storage_module_1 = require("./file-storage/file-storage.module");
const report_module_1 = require("./report/report.module");
const ai_module_1 = require("./ai/ai.module");
const compliance_module_1 = require("./compliance/compliance.module");
const health_module_1 = require("./health/health.module");
const module_registry_module_1 = require("./module-registry/module-registry.module");
const system_config_module_1 = require("./system-config/system-config.module");
const documents_module_1 = require("./documents/documents.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const team_members_module_1 = require("./team-members/team-members.module");
const interns_module_1 = require("./interns/interns.module");
const tasks_module_1 = require("./tasks/tasks.module");
const audits_module_1 = require("./audits/audits.module");
const risk_module_1 = require("./risk/risk.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRoot({
                type: 'postgres',
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT || '5432'),
                username: process.env.DB_USER || 'postgres',
                password: process.env.DB_PASSWORD || 'postgres',
                database: process.env.DB_NAME || 'nullgovern',
                autoLoadEntities: true,
                synchronize: process.env.NODE_ENV !== 'production',
            }),
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            organizations_module_1.OrganizationsModule,
            rbac_module_1.RbacModule,
            settings_module_1.SettingsModule,
            activity_log_module_1.ActivityLogModule,
            numbering_module_1.NumberingModule,
            status_module_1.StatusModule,
            notifications_module_1.NotificationsModule,
            search_module_1.SearchModule,
            workflow_module_1.WorkflowModule,
            approval_module_1.ApprovalModule,
            file_storage_module_1.FileStorageModule,
            report_module_1.ReportModule,
            ai_module_1.AiModule,
            health_module_1.HealthModule,
            module_registry_module_1.ModuleRegistryModule,
            system_config_module_1.SystemConfigModule,
            documents_module_1.DocumentsModule,
            dashboard_module_1.DashboardModule,
            team_members_module_1.TeamMembersModule,
            interns_module_1.InternsModule,
            tasks_module_1.TasksModule,
            audits_module_1.AuditsModule,
            risk_module_1.RiskModule,
            compliance_module_1.ComplianceModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map