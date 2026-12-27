import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StatusDefinition } from './entities/status-definition.entity';

@Injectable()
export class StatusService {
  constructor(
    @InjectRepository(StatusDefinition)
    private readonly statusRepo: Repository<StatusDefinition>,
  ) {}

  async getStatusesForModule(tenantId: string, module: string): Promise<StatusDefinition[]> {
    return this.statusRepo.find({
      where: { tenantId, module },
      order: { orderIndex: 'ASC' },
    });
  }
}
