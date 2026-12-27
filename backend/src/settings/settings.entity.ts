import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('settings')
export class Setting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  tenantId: string;

  @Column({ type: 'varchar', length: 200 })
  key: string;

  @Column({ type: 'jsonb' })
  value: any;

  @Column({ type: 'varchar', length: 50, default: 'string' })
  type: string; // string | number | boolean | json

  @Column({ type: 'varchar', length: 100, nullable: true })
  group: string; // e.g. 'general', 'security', 'notifications'

  @Column({ type: 'boolean', default: false })
  isPublic: boolean; // can be read without auth

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
