import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';
import { Risk } from './risk.entity';

@Entity('risk_owners')
export class RiskOwner extends TenantAwareEntity {
  @ManyToOne(() => Risk, (risk) => risk.owners, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'risk_id' })
  risk: Risk;

  @Column({ type: 'uuid' })
  risk_id: string;

  @Column({ type: 'uuid' })
  user_id: string;
}
