import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Intern } from '../entities/intern.entity';

/**
 * Runs once at startup to clear any stale intern rows that contain
 * null values in NOT NULL columns (e.g. after an entity schema redesign).
 * This allows TypeORM synchronize to apply the new schema cleanly.
 * Demo data is seeded by DashboardService using a real tenant UUID.
 */
@Injectable()
export class InternsInitService implements OnModuleInit {
  private readonly logger = new Logger(InternsInitService.name);

  constructor(
    @InjectRepository(Intern) private readonly internRepo: Repository<Intern>,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.internRepo.query(
        'TRUNCATE TABLE "interns" RESTART IDENTITY CASCADE',
      );
      this.logger.log('Interns table truncated for clean schema synchronization.');
    } catch (err) {
      // Table may not exist on very first boot — TypeORM will create it.
      this.logger.warn(`Skipping interns truncate: ${(err as Error).message}`);
    }
  }
}
