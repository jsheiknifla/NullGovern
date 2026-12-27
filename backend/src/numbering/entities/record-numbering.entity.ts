import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('record_numbering')
export class RecordNumbering {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  tenantId: string;

  @Column({ type: 'varchar', length: 50 })
  prefix: string; // e.g. 'AUD', 'RSK'

  @Column({ type: 'int', default: 1 })
  nextNumber: number;

  @Column({ type: 'int', default: 6 })
  padding: number; // e.g. 6 -> '000001'
}
