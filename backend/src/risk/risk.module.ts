import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Risk } from './entities/risk.entity';
import { RiskCategory } from './entities/risk-category.entity';
import { RiskOwner } from './entities/risk-owner.entity';
import { RiskAssessment } from './entities/risk-assessment.entity';
import { RiskService } from './services/risk.service';
import { RiskController } from './controllers/risk.controller';
import { ActivityLogModule } from '../activity-log/activity-log.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Risk, RiskCategory, RiskOwner, RiskAssessment]),
    ActivityLogModule,
  ],
  controllers: [RiskController],
  providers: [RiskService],
  exports: [RiskService],
})
export class RiskModule {}
