import { TasksService } from '../services/tasks.service';
import { CreateTaskDto, UpdateTaskDto } from '../dto/task.dto';
import type { AuthenticatedUser } from '../../common/interfaces';
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    create(user: AuthenticatedUser, dto: CreateTaskDto): Promise<import("../entities/task.entity").Task>;
    findAll(user: AuthenticatedUser): Promise<import("../entities/task.entity").Task[]>;
    findOne(id: string, user: AuthenticatedUser): Promise<import("../entities/task.entity").Task>;
    update(id: string, user: AuthenticatedUser, dto: UpdateTaskDto): Promise<import("../entities/task.entity").Task>;
    remove(id: string, user: AuthenticatedUser): Promise<void>;
}
