import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities';

@Entity('document_folders')
export class DocumentFolder extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'uuid', nullable: true })
  parentId: string;

  @ManyToOne(() => DocumentFolder, (f) => f.children, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'parentId' })
  parent: DocumentFolder;

  @OneToMany(() => DocumentFolder, (f) => f.parent)
  children: DocumentFolder[];

  @Column({ type: 'text', nullable: true })
  path: string; // materialized path e.g. /root/legal/contracts

  @Column({ type: 'varchar', length: 50, default: 'internal' })
  confidentialityLevel: string;

  @Column({ type: 'simple-array', nullable: true })
  allowedRoles: string[];
}
