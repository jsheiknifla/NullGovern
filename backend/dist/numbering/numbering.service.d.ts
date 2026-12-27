import { Repository } from 'typeorm';
import { RecordNumbering } from './entities/record-numbering.entity';
export declare class NumberingService {
    private readonly numberingRepo;
    constructor(numberingRepo: Repository<RecordNumbering>);
    generateNextNumber(tenantId: string, prefix: string): Promise<string>;
}
