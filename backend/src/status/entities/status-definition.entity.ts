import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('status_definitions')
export class StatusDefinition {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  tenantId: string;

  @Column({ type: 'varchar', length: 100 })
  module: string; // e.g. 'governance', 'risk'

  @Column({ type: 'varchar', length: 100 })
  name: string; // e.g. 'Draft', 'Pending Review'

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string;

  @Column({ type: 'int', default: 0 })
  orderIndex: number;
}
