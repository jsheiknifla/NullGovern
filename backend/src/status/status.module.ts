import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatusService } from './status.service';
import { StatusDefinition } from './entities/status-definition.entity';

@Module({
  imports: [TypeOrmModule.forFeature([StatusDefinition])],
  providers: [StatusService],
  exports: [StatusService],
})
export class StatusModule {}
