import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Task } from '../entities/task.entity';
import { CreateTaskDto, UpdateTaskDto } from '../dto/task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,
  ) {}

  async create(tenantId: string, userId: string, dto: CreateTaskDto): Promise<Task> {
    const task = this.taskRepo.create({
      ...dto,
      tenantId,
      createdBy: userId,
      updatedBy: userId,
      status: dto.status || 'pending',
    });
    return this.taskRepo.save(task);
  }

  async findAll(tenantId: string): Promise<Task[]> {
    return this.taskRepo.find({
      where: { tenantId },
      order: { dueDate: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string, tenantId: string): Promise<Task> {
    const task = await this.taskRepo.findOne({
      where: { id, tenantId },
    });
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async update(id: string, tenantId: string, userId: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id, tenantId);
    Object.assign(task, {
      ...dto,
      updatedBy: userId,
    });
    return this.taskRepo.save(task);
  }

  async remove(id: string, tenantId: string): Promise<void> {
    const task = await this.findOne(id, tenantId);
    await this.taskRepo.softRemove(task);
  }

  async count(tenantId: string): Promise<number> {
    return this.taskRepo.count({ where: { tenantId } });
  }

  async countPending(tenantId: string): Promise<number> {
    return this.taskRepo.count({
      where: {
        tenantId,
        status: Not('completed'),
      },
    });
  }
}
