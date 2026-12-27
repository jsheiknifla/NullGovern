import { Entity, Column, Index, OneToMany } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { Risk } from './risk.entity';

@Index(['tenantId', 'name'], { unique: true })
@Entity('risk_categories')
export class RiskCategory extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @OneToMany(() => Risk, (risk) => risk.category)
  risks: Risk[];
}
