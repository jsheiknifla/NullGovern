import { Entity, Column, OneToMany, Index } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { ControlRequirement } from './control-requirement.entity';
import { ControlEvidence } from './control-evidence.entity';
import { ControlAssessment } from './control-assessment.entity';

@Index(['tenantId', 'controlCode'], { unique: true })
@Entity('compliance_controls')
export class Control extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 100 })
  controlCode: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  controlType?: string;

  @Column({ type: 'varchar', length: 50, default: 'planned' })
  implementationStatus: string;

  @Column({ type: 'uuid', nullable: true })
  ownerId?: string;

  @OneToMany(() => ControlRequirement, (cr) => cr.control)
  requirementMappings: ControlRequirement[];

  @OneToMany(() => ControlEvidence, (ev) => ev.control)
  evidence: ControlEvidence[];

  @OneToMany(() => ControlAssessment, (assessment) => assessment.control)
  assessments: ControlAssessment[];
}
