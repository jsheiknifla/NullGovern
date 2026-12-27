import { Entity, Column, OneToMany, Index } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { ComplianceRequirement } from './compliance-requirement.entity';

@Index(['tenantId', 'name'], { unique: true })
@Entity('compliance_frameworks')
export class ComplianceFramework extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  frameworkVersion?: string;

  @OneToMany(() => ComplianceRequirement, (req) => req.framework)
  requirements: ComplianceRequirement[];
}
