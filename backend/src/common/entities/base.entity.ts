import {
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  VersionColumn,
} from 'typeorm';

/**
 * TenantAwareEntity
 * ------------------
 * Extends BaseEntity with a mandatory tenantId column.
 * ALL domain entities across every module MUST extend this class
 * to ensure multi-tenant data isolation.
 */
export abstract class TenantAwareEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ── Tenant isolation ──────────────────────────────────────
  @Column({ type: 'uuid' })
  tenantId: string;

  // ── Audit metadata ────────────────────────────────────────
  @Column({ type: 'uuid', nullable: true })
  createdBy: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'uuid', nullable: true })
  updatedBy: string;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  // ── Status & approval ─────────────────────────────────────
  @Column({ type: 'varchar', length: 50, default: 'draft' })
  status: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  approvalStatus: string;

  // ── Versioning ────────────────────────────────────────────
  @VersionColumn()
  version: number;

  // ── Soft delete ───────────────────────────────────────────
  @DeleteDateColumn({ type: 'timestamptz' })
  deletedAt?: Date;

  // ── Rich metadata (stored as JSONB for flexibility) ───────
  @Column({ type: 'jsonb', nullable: true, default: '[]' })
  attachments: Array<{
    id: string;
    fileName: string;
    fileUrl: string;
    fileSize: number;
    mimeType: string;
    uploadedBy: string;
    uploadedAt: string;
  }>;
}
