import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities';
import { Document } from './document.entity';

@Entity('document_versions')
export class DocumentVersion extends TenantAwareEntity {
  @Column({ type: 'uuid' })
  documentId: string;

  @ManyToOne(() => Document, (d) => d.versions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'documentId' })
  document: Document;

  @Column({ type: 'integer' })
  versionNumber: number;

  @Column({ type: 'varchar', length: 20, nullable: true })
  versionLabel: string; // e.g. "1.0", "2.1"

  @Column({ type: 'varchar', length: 1000 })
  fileUrl: string;

  @Column({ type: 'varchar', length: 255 })
  fileName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  mimeType: string;

  @Column({ type: 'bigint', nullable: true })
  fileSize: number;

  @Column({ type: 'text', nullable: true })
  changeLog: string;

  @Column({ type: 'boolean', default: false })
  isCurrent: boolean;
}
