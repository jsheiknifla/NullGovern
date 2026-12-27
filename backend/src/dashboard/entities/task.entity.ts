import { Entity, Column } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities';

@Entity('tasks')
export class Task extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 50, default: 'low' })
  priority: string;

  @Column({ type: 'timestamptz' })
  dueDate: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  assignedTo: string;
}
