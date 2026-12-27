import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Intern } from './entities/intern.entity';
import { InternsController } from './controllers/interns.controller';
import { InternsService } from './services/interns.service';
import { InternsInitService } from './services/interns.init.service';
import { ActivityLogModule } from '../activity-log/activity-log.module';

@Module({
  imports: [TypeOrmModule.forFeature([Intern]), ActivityLogModule],
  controllers: [InternsController],
  providers: [InternsService, InternsInitService],
  exports: [InternsService],
})
export class InternsModule {}
