import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { Control } from './control.entity';

@Entity('compliance_control_evidence')
export class ControlEvidence extends TenantAwareEntity {
  @Column({ type: 'uuid' })
  controlId: string;

  @ManyToOne(() => Control, (control) => control.evidence, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'controlId' })
  control: Control;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  fileUrl?: string;

  @Column({ type: 'timestamptz', nullable: true })
  collectedAt?: Date;
}
