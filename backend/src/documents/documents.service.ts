import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, In } from 'typeorm';
import { Document, DocumentStatus } from './entities/document.entity';
import { DocumentFolder } from './entities/document-folder.entity';
import { DocumentVersion } from './entities/document-version.entity';
import { DocumentAccessLog, DocumentAccessType } from './entities/document-access-log.entity';
import { CreateDocumentDto, UpdateDocumentDto, UpdateDocumentStatusDto, MoveDocumentDto, DocumentQueryDto } from './dto/document.dto';
import { CreateFolderDto, UpdateFolderDto } from './dto/folder.dto';
import { NumberingService } from '../numbering/numbering.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { SearchService } from '../search/search.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ActivityEvent } from '../common/interfaces';
import { NotificationChannel, NotificationType } from '../notifications/notification.interface';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private readonly docRepo: Repository<Document>,
    @InjectRepository(DocumentFolder)
    private readonly folderRepo: Repository<DocumentFolder>,
    @InjectRepository(DocumentVersion)
    private readonly versionRepo: Repository<DocumentVersion>,
    @InjectRepository(DocumentAccessLog)
    private readonly accessLogRepo: Repository<DocumentAccessLog>,
    private readonly numberingService: NumberingService,
    private readonly activityLogService: ActivityLogService,
    private readonly searchService: SearchService,
    private readonly notificationsService: NotificationsService,
  ) {}

  // ── Folders ──────────────────────────────────────────────────

  async createFolder(tenantId: string, userId: string, dto: CreateFolderDto): Promise<DocumentFolder> {
    let path = `/${dto.name}`;
    if (dto.parentId) {
      const parent = await this.folderRepo.findOne({ where: { id: dto.parentId, tenantId } });
      if (!parent) throw new NotFoundException('Parent folder not found');
      path = `${parent.path}/${dto.name}`;
    }
    const folder = this.folderRepo.create({ ...dto, tenantId, createdBy: userId, path });
    const saved = await this.folderRepo.save(folder);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_CREATED, targetType: 'document_folder', targetId: saved.id });
    return saved;
  }

  async getFolders(tenantId: string, parentId?: string): Promise<DocumentFolder[]> {
    const where: any = { tenantId };
    where.parentId = parentId ? parentId : IsNull();
    return this.folderRepo.find({ where, relations: ['children'], order: { name: 'ASC' } });
  }

  async getFolderTree(tenantId: string): Promise<DocumentFolder[]> {
    return this.folderRepo.find({ where: { tenantId, parentId: IsNull() }, relations: ['children'] });
  }

  async updateFolder(id: string, tenantId: string, userId: string, dto: UpdateFolderDto): Promise<DocumentFolder> {
    const folder = await this.folderRepo.findOne({ where: { id, tenantId } });
    if (!folder) throw new NotFoundException('Folder not found');
    Object.assign(folder, { ...dto, updatedBy: userId });
    const saved = await this.folderRepo.save(folder);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_UPDATED, targetType: 'document_folder', targetId: id });
    return saved;
  }

  async deleteFolder(id: string, tenantId: string, userId: string): Promise<void> {
    const folder = await this.folderRepo.findOne({ where: { id, tenantId } });
    if (!folder) throw new NotFoundException('Folder not found');
    const docCount = await this.docRepo.count({ where: { folderId: id, tenantId } });
    if (docCount > 0) throw new BadRequestException('Folder contains documents. Move or delete them first.');
    await this.folderRepo.softRemove(folder);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_ARCHIVED, targetType: 'document_folder', targetId: id });
  }

  // ── Documents ────────────────────────────────────────────────

  async create(tenantId: string, userId: string, dto: CreateDocumentDto): Promise<Document> {
    const documentNumber = await this.numberingService.generateNextNumber(tenantId, 'DOC');
    const doc = this.docRepo.create({
      ...dto,
      documentNumber,
      tenantId,
      createdBy: userId,
      updatedBy: userId,
      documentStatus: DocumentStatus.DRAFT,
    });
    const saved = await this.docRepo.save(doc);

    // Create initial version if file provided
    if (dto.fileUrl) {
      await this.createVersion(saved, userId, dto.fileUrl, dto.fileName!, dto.mimeType, dto.fileSize, dto.changeLog || 'Initial version');
    }

    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_CREATED, targetType: 'document', targetId: saved.id, meta: { documentNumber, title: dto.title } });
    await this.indexDocument(saved);
    return saved;
  }

  async findAll(tenantId: string, query: DocumentQueryDto): Promise<{ data: Document[]; total: number }> {
    const { q, documentType, documentStatus, department, category, folderId, ownerId, tags, page = 1, limit = 20 } = query;
    const qb = this.docRepo.createQueryBuilder('d')
      .where('d.tenantId = :tenantId', { tenantId })
      .andWhere('d.deletedAt IS NULL');

    if (q) qb.andWhere('(d.title ILIKE :q OR d.documentNumber ILIKE :q OR d.description ILIKE :q)', { q: `%${q}%` });
    if (documentType) qb.andWhere('d.documentType = :documentType', { documentType });
    if (documentStatus) qb.andWhere('d.documentStatus = :documentStatus', { documentStatus });
    if (department) qb.andWhere('d.department ILIKE :department', { department: `%${department}%` });
    if (category) qb.andWhere('d.category ILIKE :category', { category: `%${category}%` });
    if (folderId) qb.andWhere('d.folderId = :folderId', { folderId });
    if (ownerId) qb.andWhere('d.ownerId = :ownerId', { ownerId });
    if (tags) qb.andWhere(':tag = ANY(string_to_array(d.tags, \',\'))', { tag: tags });

    qb.orderBy('d.updatedAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async validateDocumentsExist(tenantId: string, ids: string[]): Promise<boolean> {
    if (!ids || ids.length === 0) return true;
    const count = await this.docRepo.count({
      where: { id: In(ids), tenantId, deletedAt: IsNull() },
    });
    return count === ids.length;
  }

  async findOne(id: string, tenantId: string, userId: string): Promise<Document> {
    const doc = await this.docRepo.findOne({ where: { id, tenantId }, relations: ['folder', 'versions'] });
    if (!doc) throw new NotFoundException('Document not found');
    await this.accessLogRepo.save(this.accessLogRepo.create({ tenantId, documentId: id, userId, accessType: DocumentAccessType.VIEW }));
    return doc;
  }

  async update(id: string, tenantId: string, userId: string, dto: UpdateDocumentDto): Promise<Document> {
    const doc = await this.docRepo.findOne({ where: { id, tenantId } });
    if (!doc) throw new NotFoundException('Document not found');

    const hadFile = !!doc.fileUrl;
    Object.assign(doc, { ...dto, updatedBy: userId });

    // New file upload = new version
    if (dto.fileUrl && dto.fileUrl !== doc.fileUrl) {
      doc.currentVersionNumber += 1;
      await this.createVersion(doc, userId, dto.fileUrl, dto.fileName!, dto.mimeType, dto.fileSize, dto.changeLog || `Version ${doc.currentVersionNumber}`);
    }

    const saved = await this.docRepo.save(doc);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_UPDATED, targetType: 'document', targetId: id, meta: { title: doc.title } });
    await this.indexDocument(saved);
    return saved;
  }

  async updateStatus(id: string, tenantId: string, userId: string, dto: UpdateDocumentStatusDto): Promise<Document> {
    const doc = await this.docRepo.findOne({ where: { id, tenantId } });
    if (!doc) throw new NotFoundException('Document not found');

    const prevStatus = doc.documentStatus;
    doc.documentStatus = dto.documentStatus;
    doc.updatedBy = userId;
    const saved = await this.docRepo.save(doc);

    await this.activityLogService.logEvent({
      tenantId, userId, action: ActivityEvent.STATUS_CHANGED, targetType: 'document', targetId: id,
      meta: { from: prevStatus, to: dto.documentStatus, comment: dto.comment },
    });

    // Notify relevant parties
    await this.notifyStatusChange(saved, tenantId, userId, dto.documentStatus, dto.comment);
    await this.indexDocument(saved);
    return saved;
  }

  async move(id: string, tenantId: string, userId: string, dto: MoveDocumentDto): Promise<Document> {
    const doc = await this.docRepo.findOne({ where: { id, tenantId } });
    if (!doc) throw new NotFoundException('Document not found');
    if (dto.folderId) {
      const folder = await this.folderRepo.findOne({ where: { id: dto.folderId, tenantId } });
      if (!folder) throw new NotFoundException('Target folder not found');
    }
    doc.folderId = dto.folderId ?? null!;
    doc.updatedBy = userId;
    const saved = await this.docRepo.save(doc);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_UPDATED, targetType: 'document', targetId: id, meta: { action: 'moved', folderId: dto.folderId } });
    return saved;
  }

  async copy(id: string, tenantId: string, userId: string): Promise<Document> {
    const original = await this.docRepo.findOne({ where: { id, tenantId } });
    if (!original) throw new NotFoundException('Document not found');
    const documentNumber = await this.numberingService.generateNextNumber(tenantId, 'DOC');
    const copy = this.docRepo.create({
      ...original,
      id: undefined as any,
      documentNumber,
      title: `Copy of ${original.title}`,
      documentStatus: DocumentStatus.DRAFT,
      createdBy: userId,
      updatedBy: userId,
      createdAt: undefined as any,
      updatedAt: undefined as any,
      deletedAt: undefined,
      currentVersionNumber: 1,
    });
    const saved = await this.docRepo.save(copy);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_CREATED, targetType: 'document', targetId: saved.id, meta: { copiedFrom: id } });
    await this.indexDocument(saved);
    return saved;
  }

  async archive(id: string, tenantId: string, userId: string): Promise<Document> {
    return this.updateStatus(id, tenantId, userId, { documentStatus: DocumentStatus.ARCHIVED });
  }

  async restore(id: string, tenantId: string, userId: string): Promise<Document> {
    const doc = await this.docRepo.findOne({ where: { id, tenantId }, withDeleted: true });
    if (!doc) throw new NotFoundException('Document not found');
    if (doc.deletedAt) {
      await this.docRepo.restore(id);
    }
    doc.documentStatus = DocumentStatus.DRAFT;
    doc.deletedAt = undefined;
    doc.updatedBy = userId;
    const saved = await this.docRepo.save(doc);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_RESTORED, targetType: 'document', targetId: id });
    return saved;
  }

  async softDelete(id: string, tenantId: string, userId: string): Promise<void> {
    const doc = await this.docRepo.findOne({ where: { id, tenantId } });
    if (!doc) throw new NotFoundException('Document not found');
    await this.docRepo.softRemove(doc);
    await this.searchService.remove(id, tenantId);
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_ARCHIVED, targetType: 'document', targetId: id });
  }

  async trackDownload(id: string, tenantId: string, userId: string): Promise<void> {
    await this.accessLogRepo.save(this.accessLogRepo.create({ tenantId, documentId: id, userId, accessType: DocumentAccessType.DOWNLOAD }));
    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.ATTACHMENT_UPLOADED, targetType: 'document', targetId: id, meta: { action: 'download' } });
  }

  // ── Versions ─────────────────────────────────────────────────

  async getVersions(documentId: string, tenantId: string): Promise<DocumentVersion[]> {
    const doc = await this.docRepo.findOne({ where: { id: documentId, tenantId } });
    if (!doc) throw new NotFoundException('Document not found');
    return this.versionRepo.find({ where: { documentId }, order: { versionNumber: 'DESC' } });
  }

  async restoreVersion(documentId: string, versionId: string, tenantId: string, userId: string): Promise<Document> {
    const doc = await this.docRepo.findOne({ where: { id: documentId, tenantId } });
    if (!doc) throw new NotFoundException('Document not found');
    const version = await this.versionRepo.findOne({ where: { id: versionId, documentId } });
    if (!version) throw new NotFoundException('Version not found');

    // Mark all versions as not current
    await this.versionRepo.update({ documentId }, { isCurrent: false });

    doc.currentVersionNumber += 1;
    doc.fileUrl = version.fileUrl;
    doc.fileName = version.fileName;
    doc.mimeType = version.mimeType;
    doc.fileSize = version.fileSize;
    doc.updatedBy = userId;

    const newVersion = await this.createVersion(doc, userId, version.fileUrl, version.fileName, version.mimeType, version.fileSize, `Restored from version ${version.versionNumber}`);
    const saved = await this.docRepo.save(doc);

    await this.activityLogService.logEvent({ tenantId, userId, action: ActivityEvent.RECORD_RESTORED, targetType: 'document_version', targetId: documentId, meta: { restoredVersionId: versionId } });
    return saved;
  }

  // ── Dashboard ────────────────────────────────────────────────

  async getDashboardStats(tenantId: string, userId?: string) {
    // Build the recentlyViewed query scoped to tenantId only;
    // add userId filter only when a real user UUID is provided.
    const recentlyViewedQb = this.accessLogRepo.createQueryBuilder('al')
      .where('al.tenantId = :tenantId', { tenantId })
      .orderBy('al.accessedAt', 'DESC')
      .take(5);
    if (userId) {
      recentlyViewedQb.andWhere('al.userId = :userId', { userId });
    }

    const [total, pendingApproval, draft, approved, recentlyUpdated, expiringSoon, recentlyViewed] = await Promise.all([
      this.docRepo.count({ where: { tenantId } }),
      this.docRepo.count({ where: { tenantId, documentStatus: DocumentStatus.PENDING_APPROVAL } }),
      this.docRepo.count({ where: { tenantId, documentStatus: DocumentStatus.DRAFT } }),
      this.docRepo.count({ where: { tenantId, documentStatus: DocumentStatus.APPROVED } }),
      this.docRepo.find({ where: { tenantId }, order: { updatedAt: 'DESC' }, take: 5 }),
      this.docRepo.createQueryBuilder('d')
        .where('d.tenantId = :tenantId', { tenantId })
        .andWhere('d.expiryDate IS NOT NULL')
        .andWhere('d.expiryDate <= :soon', { soon: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) })
        .andWhere('d.expiryDate > :now', { now: new Date() })
        .orderBy('d.expiryDate', 'ASC')
        .take(5)
        .getMany(),
      recentlyViewedQb.getMany(),
    ]);

    return { total, pendingApproval, draft, approved, recentlyUpdated, expiringSoon, recentlyViewed };
  }

  // ── Private helpers ──────────────────────────────────────────

  private async createVersion(
    doc: Document,
    userId: string,
    fileUrl: string,
    fileName: string,
    mimeType?: string,
    fileSize?: number,
    changeLog?: string,
  ): Promise<DocumentVersion> {
    await this.versionRepo.update({ documentId: doc.id }, { isCurrent: false });
    const version = this.versionRepo.create({
      documentId: doc.id,
      tenantId: doc.tenantId,
      createdBy: userId,
      versionNumber: doc.currentVersionNumber,
      versionLabel: `${doc.currentVersionNumber}.0`,
      fileUrl,
      fileName,
      mimeType,
      fileSize,
      changeLog,
      isCurrent: true,
    });
    return this.versionRepo.save(version);
  }

  private async indexDocument(doc: Document): Promise<void> {
    await this.searchService.index({
      id: doc.id,
      tenantId: doc.tenantId,
      module: 'documents',
      entityType: doc.documentType,
      title: `${doc.documentNumber} - ${doc.title}`,
      description: doc.description,
      tags: doc.tags,
      meta: { department: doc.department, category: doc.category, status: doc.documentStatus, ownerId: doc.ownerId },
      url: `/documents/${doc.id}`,
      createdAt: doc.createdAt,
    });
  }

  private async notifyStatusChange(doc: Document, tenantId: string, actorId: string, newStatus: DocumentStatus, comment?: string): Promise<void> {
    const recipients: string[] = [];
    if (newStatus === DocumentStatus.PENDING_APPROVAL && doc.approverId) recipients.push(doc.approverId);
    if (newStatus === DocumentStatus.UNDER_REVIEW && doc.reviewerId) recipients.push(doc.reviewerId);
    if ((newStatus === DocumentStatus.APPROVED || newStatus === DocumentStatus.REJECTED) && doc.ownerId) recipients.push(doc.ownerId);

    await Promise.all(
      recipients
        .filter((r) => r !== actorId)
        .map((userId) =>
          this.notificationsService.send({
            tenantId,
            userId,
            title: `Document ${newStatus.replace('_', ' ')}: ${doc.title}`,
            message: comment || `Document "${doc.title}" (${doc.documentNumber}) status changed to ${newStatus}.`,
            type: newStatus === DocumentStatus.REJECTED ? NotificationType.WARNING : NotificationType.INFO,
            channel: NotificationChannel.IN_APP,
            link: `/documents/${doc.id}`,
          }),
        ),
    );
  }

  // ── Expiry notifications (called by scheduler) ────────────────
  async notifyExpiringDocuments(tenantId: string): Promise<void> {
    const soon = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const docs = await this.docRepo.createQueryBuilder('d')
      .where('d.tenantId = :tenantId', { tenantId })
      .andWhere('d.expiryDate IS NOT NULL')
      .andWhere('d.expiryDate <= :soon', { soon })
      .andWhere('d.expiryDate > :now', { now: new Date() })
      .andWhere('d.documentStatus != :archived', { archived: DocumentStatus.ARCHIVED })
      .getMany();

    for (const doc of docs) {
      if (doc.ownerId) {
        await this.notificationsService.send({
          tenantId,
          userId: doc.ownerId,
          title: `Document Expiring Soon: ${doc.title}`,
          message: `Document "${doc.title}" (${doc.documentNumber}) expires on ${doc.expiryDate?.toDateString()}.`,
          type: NotificationType.WARNING,
          channel: NotificationChannel.IN_APP,
          link: `/documents/${doc.id}`,
        });
      }
    }
  }

  async count(tenantId: string): Promise<number> {
    return this.docRepo.count({ where: { tenantId } });
  }
}
