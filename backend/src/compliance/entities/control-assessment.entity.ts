import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { Control } from './control.entity';

@Entity('compliance_control_assessments')
export class ControlAssessment extends TenantAwareEntity {
  @Column({ type: 'uuid' })
  controlId: string;

  @ManyToOne(() => Control, (control) => control.assessments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'controlId' })
  control: Control;

  @Column({ type: 'uuid', nullable: true })
  assessorId?: string;

  @Column({ type: 'varchar', length: 50, default: 'effective' })
  result: string;

  @Column({ type: 'text', nullable: true })
  findings?: string;

  @Column({ type: 'timestamptz', nullable: true })
  assessedAt?: Date;
}
