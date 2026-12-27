import { Entity, Column, CreateDateColumn, PrimaryGeneratedColumn } from 'typeorm';

export enum DocumentAccessType {
  VIEW = 'view',
  DOWNLOAD = 'download',
  SHARE = 'share',
}

@Entity('document_access_logs')
export class DocumentAccessLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  tenantId: string;

  @Column({ type: 'uuid' })
  documentId: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'enum', enum: DocumentAccessType })
  accessType: DocumentAccessType;

  @CreateDateColumn({ type: 'timestamptz' })
  accessedAt: Date;
}
