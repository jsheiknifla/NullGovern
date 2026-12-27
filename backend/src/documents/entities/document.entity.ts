import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities';
import { DocumentFolder } from './document-folder.entity';
import { DocumentVersion } from './document-version.entity';

export enum DocumentType {
  POLICY = 'policy',
  SOP = 'sop',
  STANDARD = 'standard',
  GUIDELINE = 'guideline',
  FORM = 'form',
  TEMPLATE = 'template',
  AGREEMENT = 'agreement',
  CONTRACT = 'contract',
  EVIDENCE = 'evidence',
  REPORT = 'report',
  MANUAL = 'manual',
  CUSTOM = 'custom',
}

export enum DocumentStatus {
  DRAFT = 'draft',
  UNDER_REVIEW = 'under_review',
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
  REJECTED = 'rejected',
}

export enum ConfidentialityLevel {
  PUBLIC = 'public',
  INTERNAL = 'internal',
  CONFIDENTIAL = 'confidential',
  RESTRICTED = 'restricted',
}

@Entity('documents')
export class Document extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 50, unique: false })
  documentNumber: string;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: DocumentType, default: DocumentType.POLICY })
  documentType: DocumentType;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string;

  @Column({ type: 'uuid', nullable: true })
  ownerId: string;

  @Column({ type: 'uuid', nullable: true })
  approverId: string;

  @Column({ type: 'uuid', nullable: true })
  reviewerId: string;

  @Column({ type: 'enum', enum: DocumentStatus, default: DocumentStatus.DRAFT })
  documentStatus: DocumentStatus;

  @Column({ type: 'enum', enum: ConfidentialityLevel, default: ConfidentialityLevel.INTERNAL })
  confidentialityLevel: ConfidentialityLevel;

  @Column({ type: 'timestamptz', nullable: true })
  effectiveDate: Date;

  @Column({ type: 'timestamptz', nullable: true })
  expiryDate: Date;

  @Column({ type: 'timestamptz', nullable: true })
  reviewDate: Date;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @Column({ type: 'uuid', nullable: true })
  folderId: string;

  @ManyToOne(() => DocumentFolder, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'folderId' })
  folder: DocumentFolder;

  @OneToMany(() => DocumentVersion, (v) => v.document)
  versions: DocumentVersion[];

  // Current file reference
  @Column({ type: 'varchar', length: 1000, nullable: true })
  fileUrl: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  fileName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  mimeType: string;

  @Column({ type: 'bigint', nullable: true })
  fileSize: number;

  @Column({ type: 'integer', default: 1 })
  currentVersionNumber: number;

  @Column({ type: 'jsonb', nullable: true })
  meta: Record<string, any>;
}
