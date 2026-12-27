import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Audit } from './entities/audit.entity';
import { AuditFinding } from './entities/audit-finding.entity';
import { AuditsController } from './controllers/audits.controller';
import { AuditsService } from './services/audits.service';
import { ActivityLogModule } from '../activity-log/activity-log.module';
import { NumberingModule } from '../numbering/numbering.module';
import { DocumentsModule } from '../documents/documents.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Audit, AuditFinding]),
    ActivityLogModule,
    NumberingModule,
    DocumentsModule,
  ],
  controllers: [AuditsController],
  providers: [AuditsService],
  exports: [AuditsService],
})
export class AuditsModule {}
