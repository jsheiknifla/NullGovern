import { Entity, Column, OneToMany, Index } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { AuditFinding } from './audit-finding.entity';

export enum AuditType {
  INTERNAL = 'Internal',
  EXTERNAL = 'External',
  COMPLIANCE = 'Compliance',
  SECURITY = 'Security',
  ISO = 'ISO',
  VENDOR = 'Vendor',
  FINANCIAL = 'Financial',
  OPERATIONAL = 'Operational',
}

export enum AuditStatus {
  DRAFT = 'Draft',
  PLANNED = 'Planned',
  SCHEDULED = 'Scheduled',
  IN_PROGRESS = 'In Progress',
  ON_HOLD = 'On Hold',
  REVIEW = 'Review',
  COMPLETED = 'Completed',
  CLOSED = 'Closed',
  CANCELLED = 'Cancelled',
}

export enum AuditPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical',
}

@Entity('audits')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'auditType'])
@Index(['tenantId', 'createdAt'])
export class Audit extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 30, unique: true })
  auditNumber: string;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: AuditType, default: AuditType.INTERNAL })
  auditType: AuditType;

  @Column({ type: 'varchar', length: 100, nullable: true })
  departmentId: string;

  // FK references stored as UUID strings (no FK constraint to keep it flexible)
  @Column({ type: 'uuid', nullable: true })
  ownerId: string;

  @Column({ type: 'uuid', nullable: true })
  leadAuditorId: string;

  @Column({ type: 'enum', enum: AuditPriority, default: AuditPriority.MEDIUM })
  priority: AuditPriority;

  @Column({ type: 'timestamptz', nullable: true })
  startDate: Date;

  @Column({ type: 'timestamptz', nullable: true })
  endDate: Date;

  @Column({ type: 'timestamptz', nullable: true })
  completionDate: Date;

  @Column({ type: 'text', nullable: true })
  scope: string;

  @Column({ type: 'text', nullable: true })
  objectives: string;

  @Column({ type: 'text', nullable: true })
  methodology: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  overallScore: number;

  @Column({ type: 'text', nullable: true })
  remarks: string;

  @Column({ type: 'int', default: 0 })
  findingsCount: number;

  @Column({ type: 'uuid', nullable: true })
  deletedBy?: string;

  // Relationships
  @OneToMany(() => AuditFinding, (finding) => finding.audit, { cascade: true })
  findings: AuditFinding[];
}
