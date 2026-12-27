import { Entity, Column, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { ComplianceFramework } from './compliance-framework.entity';
import { ControlRequirement } from './control-requirement.entity';

@Index(['tenantId', 'frameworkId', 'code'], { unique: true })
@Entity('compliance_requirements')
export class ComplianceRequirement extends TenantAwareEntity {
  @Column({ type: 'uuid' })
  frameworkId: string;

  @ManyToOne(() => ComplianceFramework, (framework) => framework.requirements, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'frameworkId' })
  framework: ComplianceFramework;

  @Column({ type: 'varchar', length: 100 })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category?: string;

  @Column({ type: 'varchar', length: 50, default: 'not_assessed' })
  complianceStatus: string;

  @OneToMany(() => ControlRequirement, (cr) => cr.requirement)
  controlMappings: ControlRequirement[];
}
