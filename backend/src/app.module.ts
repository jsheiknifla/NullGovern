import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

// Core Modules
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { RbacModule } from './rbac/rbac.module';
import { SettingsModule } from './settings/settings.module';
import { ActivityLogModule } from './activity-log/activity-log.module';
import { NumberingModule } from './numbering/numbering.module';
import { StatusModule } from './status/status.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SearchModule } from './search/search.module';

// Scaffold Modules (interfaces only)
import { WorkflowModule } from './workflow/workflow.module';
import { ApprovalModule } from './approval/approval.module';
import { FileStorageModule } from './file-storage/file-storage.module';
import { ReportModule } from './report/report.module';
import { AiModule } from './ai/ai.module';
import { ComplianceModule } from './compliance/compliance.module';
import { HealthModule } from './health/health.module';
import { ModuleRegistryModule } from './module-registry/module-registry.module';
import { SystemConfigModule } from './system-config/system-config.module';
import { DocumentsModule } from './documents/documents.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { TeamMembersModule } from './team-members/team-members.module';
import { InternsModule } from './interns/interns.module';
import { TasksModule } from './tasks/tasks.module';
import { AuditsModule } from './audits/audits.module';
import { RiskModule } from './risk/risk.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'nullgovern',
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'production',
    }),
    AuthModule,
    UsersModule,
    OrganizationsModule,
    RbacModule,
    SettingsModule,
    ActivityLogModule,
    NumberingModule,
    StatusModule,
    NotificationsModule,
    SearchModule,
    WorkflowModule,
    ApprovalModule,
    FileStorageModule,
    ReportModule,
    AiModule,
    HealthModule,
    ModuleRegistryModule,
    SystemConfigModule,
    DocumentsModule,
    DashboardModule,
    TeamMembersModule,
    InternsModule,
    TasksModule,
    AuditsModule,
    RiskModule,
    ComplianceModule,
  ],
})
export class AppModule {}
