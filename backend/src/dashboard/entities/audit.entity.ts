import { Entity, Column } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities';

@Entity('audits')
export class Audit extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 255 })
  leadAuditor: string;

  @Column({ type: 'timestamptz' })
  startDate: Date;

  @Column({ type: 'timestamptz' })
  endDate: Date;
}
