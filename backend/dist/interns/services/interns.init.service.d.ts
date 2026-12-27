import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Intern } from '../entities/intern.entity';
export declare class InternsInitService implements OnModuleInit {
    private readonly internRepo;
    private readonly logger;
    constructor(internRepo: Repository<Intern>);
    onModuleInit(): Promise<void>;
}
