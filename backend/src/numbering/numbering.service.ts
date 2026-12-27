import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecordNumbering } from './entities/record-numbering.entity';

@Injectable()
export class NumberingService {
  constructor(
    @InjectRepository(RecordNumbering)
    private readonly numberingRepo: Repository<RecordNumbering>,
  ) {}

  async generateNextNumber(tenantId: string, prefix: string): Promise<string> {
    // In a real implementation, this needs to be atomic/transactional
    let record = await this.numberingRepo.findOne({ where: { tenantId, prefix } });
    
    if (!record) {
      record = this.numberingRepo.create({ tenantId, prefix });
      await this.numberingRepo.save(record);
    }

    const currentNumber = record.nextNumber;
    record.nextNumber += 1;
    await this.numberingRepo.save(record);

    const paddedNumber = currentNumber.toString().padStart(record.padding, '0');
    return `${prefix}-${paddedNumber}`;
  }
}
