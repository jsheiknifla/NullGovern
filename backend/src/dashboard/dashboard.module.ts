import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { TeamMembersModule } from '../team-members/team-members.module';
import { InternsModule } from '../interns/interns.module';
import { TasksModule } from '../tasks/tasks.module';
import { AuditsModule } from '../audits/audits.module';
import { DocumentsModule } from '../documents/documents.module';
import { ActivityLogModule } from '../activity-log/activity-log.module';

@Module({
  imports: [
    TeamMembersModule,
    InternsModule,
    TasksModule,
    AuditsModule,
    DocumentsModule,
    ActivityLogModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
