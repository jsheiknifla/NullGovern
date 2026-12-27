import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NumberingService } from './numbering.service';
import { RecordNumbering } from './entities/record-numbering.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RecordNumbering])],
  providers: [NumberingService],
  exports: [NumberingService],
})
export class NumberingModule {}
