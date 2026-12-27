import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { Control } from './control.entity';
import { ComplianceRequirement } from './compliance-requirement.entity';

@Index(['tenantId', 'controlId', 'requirementId'], { unique: true })
@Entity('compliance_control_requirements')
export class ControlRequirement extends TenantAwareEntity {
  @Column({ type: 'uuid' })
  controlId: string;

  @ManyToOne(() => Control, (control) => control.requirementMappings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'controlId' })
  control: Control;

  @Column({ type: 'uuid' })
  requirementId: string;

  @ManyToOne(() => ComplianceRequirement, (requirement) => requirement.controlMappings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'requirementId' })
  requirement: ComplianceRequirement;

  @Column({ type: 'text', nullable: true })
  notes?: string;
}
