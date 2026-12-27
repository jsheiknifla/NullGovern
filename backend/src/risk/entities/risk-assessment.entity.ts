import { Entity, Column, Index, ManyToOne, OneToMany, JoinColumn, PrimaryGeneratedColumn } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { Risk } from './risk.entity';
import { RiskCategory } from './risk-category.entity';
import { LikelihoodLevel, ImpactLevel, ReviewOutcome, ApprovalStatus, TreatmentPlanStatus, RiskMatrixType } from '../enums/risk.enums';

@Index(['tenantId', 'riskId', 'assessmentDate'], { unique: true })
@Entity('risk_assessments')
export class RiskAssessment extends TenantAwareEntity {
  @Column({ type: 'uuid' })
  riskId: string;

  @ManyToOne(() => Risk, (risk) => risk.assessments, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'riskId' })
  risk: Risk;

  @Column({ type: 'uuid', nullable: true })
  assessorId?: string;

  @Column({ type: 'enum', enum: LikelihoodLevel })
  likelihood: LikelihoodLevel;

  @Column({ type: 'enum', enum: ImpactLevel })
  impact: ImpactLevel;

  @Column({ type: 'int' })
  score: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  methodology?: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'date' })
  assessmentDate: string;
}
