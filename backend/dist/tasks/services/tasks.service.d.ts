import { Repository } from 'typeorm';
import { Task } from '../entities/task.entity';
import { CreateTaskDto, UpdateTaskDto } from '../dto/task.dto';
export declare class TasksService {
    private readonly taskRepo;
    constructor(taskRepo: Repository<Task>);
    create(tenantId: string, userId: string, dto: CreateTaskDto): Promise<Task>;
    findAll(tenantId: string): Promise<Task[]>;
    findOne(id: string, tenantId: string): Promise<Task>;
    update(id: string, tenantId: string, userId: string, dto: UpdateTaskDto): Promise<Task>;
    remove(id: string, tenantId: string): Promise<void>;
    count(tenantId: string): Promise<number>;
    countPending(tenantId: string): Promise<number>;
}
