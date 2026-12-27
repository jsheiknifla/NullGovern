import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComplianceController } from './controllers/compliance.controller';
import { ComplianceService } from './services/compliance.service';
import { ComplianceFramework } from './entities/compliance-framework.entity';
import { ComplianceRequirement } from './entities/compliance-requirement.entity';
import { Control } from './entities/control.entity';
import { ControlRequirement } from './entities/control-requirement.entity';
import { ControlEvidence } from './entities/control-evidence.entity';
import { ControlAssessment } from './entities/control-assessment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ComplianceFramework,
      ComplianceRequirement,
      Control,
      ControlRequirement,
      ControlEvidence,
      ControlAssessment,
    ]),
  ],
  controllers: [ComplianceController],
  providers: [ComplianceService],
  exports: [ComplianceService],
})
export class ComplianceModule {}
