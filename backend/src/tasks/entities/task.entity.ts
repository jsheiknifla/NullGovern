import { Entity, Column } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';

@Entity('tasks')
export class Task extends TenantAwareEntity {
  @Column({ length: 500 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'timestamptz', nullable: true })
  dueDate: Date;

  @Column({ length: 50, default: 'medium' })
  priority: string;

  @Column({ type: 'uuid', nullable: true })
  assignedTo: string;
}
