import { Entity, Column, Index, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { RiskCategory } from './risk-category.entity';
import { RiskOwner } from './risk-owner.entity';
import { RiskAssessment } from './risk-assessment.entity';

export enum RiskStatus {
  DRAFT = 'Draft',
  IDENTIFIED = 'Identified',
  UNDER_ASSESSMENT = 'Under Assessment',
  TREATMENT_PLANNED = 'Treatment Planned',
  MITIGATION_IN_PROGRESS = 'Mitigation In Progress',
  RESIDUAL_RISK_REVIEW = 'Residual Risk Review',
  ACCEPTED = 'Accepted',
  REJECTED = 'Rejected',
  CLOSED = 'Closed',
}

@Index(['tenantId', 'title'], { unique: true })
@Index(['tenantId', 'status'])
@Index(['tenantId', 'createdAt'])
@Entity('risks')
export class Risk extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @ManyToOne(() => RiskCategory, (category) => category.risks, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category?: RiskCategory;

  @Column({ type: 'uuid', nullable: true })
  category_id?: string;

  @Column({ type: 'uuid', nullable: true })
  owner_id?: string;

  @Column({ type: 'varchar', length: 50, default: RiskStatus.DRAFT })
  declare status: RiskStatus;

  @Column({ type: 'int', nullable: true })
  likelihood_score?: number;

  @Column({ type: 'int', nullable: true })
  impact_score?: number;

  @Column({ type: 'int', nullable: true })
  inherent_score?: number;

  @Column({ type: 'int', nullable: true })
  residual_score?: number;

  // Relations
  @OneToMany(() => RiskOwner, (owner) => owner.risk)
  owners: RiskOwner[];

  @OneToMany(() => RiskAssessment, (assessment) => assessment.risk)
  assessments: RiskAssessment[];
}
