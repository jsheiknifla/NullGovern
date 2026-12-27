"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const document_entity_1 = require("./entities/document.entity");
const document_folder_entity_1 = require("./entities/document-folder.entity");
const document_version_entity_1 = require("./entities/document-version.entity");
const document_access_log_entity_1 = require("./entities/document-access-log.entity");
const numbering_service_1 = require("../numbering/numbering.service");
const activity_log_service_1 = require("../activity-log/activity-log.service");
const search_service_1 = require("../search/search.service");
const notifications_service_1 = require("../notifications/notifications.service");
const interfaces_1 = require("../common/interfaces");
const notification_interface_1 = require("../notifications/notification.interface");
let DocumentsService = class DocumentsService {
    docRepo;
    folderRepo;
    versionRepo;
    accessLogRepo;
    numberingService;
    activityLogService;
    searchService;
    notificationsService;
    constructor(docRepo, folderRepo, versionRepo, accessLogRepo, numberingService, activityLogService, searchService, notificationsService) {
        this.docRepo = docRepo;
        this.folderRepo = folderRepo;
        this.versionRepo = versionRepo;
        this.accessLogRepo = accessLogRepo;
        this.numberingService = numberingService;
        this.activityLogService = activityLogService;
        this.searchService = searchService;
        this.notificationsService = notificationsService;
    }
    async createFolder(tenantId, userId, dto) {
        let path = `/${dto.name}`;
        if (dto.parentId) {
            const parent = await this.folderRepo.findOne({ where: { id: dto.parentId, tenantId } });
            if (!parent)
                throw new common_1.NotFoundException('Parent folder not found');
            path = `${parent.path}/${dto.name}`;
        }
        const folder = this.folderRepo.create({ ...dto, tenantId, createdBy: userId, path });
        const saved = await this.folderRepo.save(folder);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_CREATED, targetType: 'document_folder', targetId: saved.id });
        return saved;
    }
    async getFolders(tenantId, parentId) {
        const where = { tenantId };
        where.parentId = parentId ? parentId : (0, typeorm_2.IsNull)();
        return this.folderRepo.find({ where, relations: ['children'], order: { name: 'ASC' } });
    }
    async getFolderTree(tenantId) {
        return this.folderRepo.find({ where: { tenantId, parentId: (0, typeorm_2.IsNull)() }, relations: ['children'] });
    }
    async updateFolder(id, tenantId, userId, dto) {
        const folder = await this.folderRepo.findOne({ where: { id, tenantId } });
        if (!folder)
            throw new common_1.NotFoundException('Folder not found');
        Object.assign(folder, { ...dto, updatedBy: userId });
        const saved = await this.folderRepo.save(folder);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_UPDATED, targetType: 'document_folder', targetId: id });
        return saved;
    }
    async deleteFolder(id, tenantId, userId) {
        const folder = await this.folderRepo.findOne({ where: { id, tenantId } });
        if (!folder)
            throw new common_1.NotFoundException('Folder not found');
        const docCount = await this.docRepo.count({ where: { folderId: id, tenantId } });
        if (docCount > 0)
            throw new common_1.BadRequestException('Folder contains documents. Move or delete them first.');
        await this.folderRepo.softRemove(folder);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_ARCHIVED, targetType: 'document_folder', targetId: id });
    }
    async create(tenantId, userId, dto) {
        const documentNumber = await this.numberingService.generateNextNumber(tenantId, 'DOC');
        const doc = this.docRepo.create({
            ...dto,
            documentNumber,
            tenantId,
            createdBy: userId,
            updatedBy: userId,
            documentStatus: document_entity_1.DocumentStatus.DRAFT,
        });
        const saved = await this.docRepo.save(doc);
        if (dto.fileUrl) {
            await this.createVersion(saved, userId, dto.fileUrl, dto.fileName, dto.mimeType, dto.fileSize, dto.changeLog || 'Initial version');
        }
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_CREATED, targetType: 'document', targetId: saved.id, meta: { documentNumber, title: dto.title } });
        await this.indexDocument(saved);
        return saved;
    }
    async findAll(tenantId, query) {
        const { q, documentType, documentStatus, department, category, folderId, ownerId, tags, page = 1, limit = 20 } = query;
        const qb = this.docRepo.createQueryBuilder('d')
            .where('d.tenantId = :tenantId', { tenantId })
            .andWhere('d.deletedAt IS NULL');
        if (q)
            qb.andWhere('(d.title ILIKE :q OR d.documentNumber ILIKE :q OR d.description ILIKE :q)', { q: `%${q}%` });
        if (documentType)
            qb.andWhere('d.documentType = :documentType', { documentType });
        if (documentStatus)
            qb.andWhere('d.documentStatus = :documentStatus', { documentStatus });
        if (department)
            qb.andWhere('d.department ILIKE :department', { department: `%${department}%` });
        if (category)
            qb.andWhere('d.category ILIKE :category', { category: `%${category}%` });
        if (folderId)
            qb.andWhere('d.folderId = :folderId', { folderId });
        if (ownerId)
            qb.andWhere('d.ownerId = :ownerId', { ownerId });
        if (tags)
            qb.andWhere(':tag = ANY(string_to_array(d.tags, \',\'))', { tag: tags });
        qb.orderBy('d.updatedAt', 'DESC').skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total };
    }
    async validateDocumentsExist(tenantId, ids) {
        if (!ids || ids.length === 0)
            return true;
        const count = await this.docRepo.count({
            where: { id: (0, typeorm_2.In)(ids), tenantId, deletedAt: (0, typeorm_2.IsNull)() },
        });
        return count === ids.length;
    }
    async findOne(id, tenantId, userId) {
        const doc = await this.docRepo.findOne({ where: { id, tenantId }, relations: ['folder', 'versions'] });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        await this.accessLogRepo.save(this.accessLogRepo.create({ tenantId, documentId: id, userId, accessType: document_access_log_entity_1.DocumentAccessType.VIEW }));
        return doc;
    }
    async update(id, tenantId, userId, dto) {
        const doc = await this.docRepo.findOne({ where: { id, tenantId } });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        const hadFile = !!doc.fileUrl;
        Object.assign(doc, { ...dto, updatedBy: userId });
        if (dto.fileUrl && dto.fileUrl !== doc.fileUrl) {
            doc.currentVersionNumber += 1;
            await this.createVersion(doc, userId, dto.fileUrl, dto.fileName, dto.mimeType, dto.fileSize, dto.changeLog || `Version ${doc.currentVersionNumber}`);
        }
        const saved = await this.docRepo.save(doc);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_UPDATED, targetType: 'document', targetId: id, meta: { title: doc.title } });
        await this.indexDocument(saved);
        return saved;
    }
    async updateStatus(id, tenantId, userId, dto) {
        const doc = await this.docRepo.findOne({ where: { id, tenantId } });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        const prevStatus = doc.documentStatus;
        doc.documentStatus = dto.documentStatus;
        doc.updatedBy = userId;
        const saved = await this.docRepo.save(doc);
        await this.activityLogService.logEvent({
            tenantId, userId, action: interfaces_1.ActivityEvent.STATUS_CHANGED, targetType: 'document', targetId: id,
            meta: { from: prevStatus, to: dto.documentStatus, comment: dto.comment },
        });
        await this.notifyStatusChange(saved, tenantId, userId, dto.documentStatus, dto.comment);
        await this.indexDocument(saved);
        return saved;
    }
    async move(id, tenantId, userId, dto) {
        const doc = await this.docRepo.findOne({ where: { id, tenantId } });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        if (dto.folderId) {
            const folder = await this.folderRepo.findOne({ where: { id: dto.folderId, tenantId } });
            if (!folder)
                throw new common_1.NotFoundException('Target folder not found');
        }
        doc.folderId = dto.folderId ?? null;
        doc.updatedBy = userId;
        const saved = await this.docRepo.save(doc);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_UPDATED, targetType: 'document', targetId: id, meta: { action: 'moved', folderId: dto.folderId } });
        return saved;
    }
    async copy(id, tenantId, userId) {
        const original = await this.docRepo.findOne({ where: { id, tenantId } });
        if (!original)
            throw new common_1.NotFoundException('Document not found');
        const documentNumber = await this.numberingService.generateNextNumber(tenantId, 'DOC');
        const copy = this.docRepo.create({
            ...original,
            id: undefined,
            documentNumber,
            title: `Copy of ${original.title}`,
            documentStatus: document_entity_1.DocumentStatus.DRAFT,
            createdBy: userId,
            updatedBy: userId,
            createdAt: undefined,
            updatedAt: undefined,
            deletedAt: undefined,
            currentVersionNumber: 1,
        });
        const saved = await this.docRepo.save(copy);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_CREATED, targetType: 'document', targetId: saved.id, meta: { copiedFrom: id } });
        await this.indexDocument(saved);
        return saved;
    }
    async archive(id, tenantId, userId) {
        return this.updateStatus(id, tenantId, userId, { documentStatus: document_entity_1.DocumentStatus.ARCHIVED });
    }
    async restore(id, tenantId, userId) {
        const doc = await this.docRepo.findOne({ where: { id, tenantId }, withDeleted: true });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        if (doc.deletedAt) {
            await this.docRepo.restore(id);
        }
        doc.documentStatus = document_entity_1.DocumentStatus.DRAFT;
        doc.deletedAt = undefined;
        doc.updatedBy = userId;
        const saved = await this.docRepo.save(doc);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_RESTORED, targetType: 'document', targetId: id });
        return saved;
    }
    async softDelete(id, tenantId, userId) {
        const doc = await this.docRepo.findOne({ where: { id, tenantId } });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        await this.docRepo.softRemove(doc);
        await this.searchService.remove(id, tenantId);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_ARCHIVED, targetType: 'document', targetId: id });
    }
    async trackDownload(id, tenantId, userId) {
        await this.accessLogRepo.save(this.accessLogRepo.create({ tenantId, documentId: id, userId, accessType: document_access_log_entity_1.DocumentAccessType.DOWNLOAD }));
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.ATTACHMENT_UPLOADED, targetType: 'document', targetId: id, meta: { action: 'download' } });
    }
    async getVersions(documentId, tenantId) {
        const doc = await this.docRepo.findOne({ where: { id: documentId, tenantId } });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        return this.versionRepo.find({ where: { documentId }, order: { versionNumber: 'DESC' } });
    }
    async restoreVersion(documentId, versionId, tenantId, userId) {
        const doc = await this.docRepo.findOne({ where: { id: documentId, tenantId } });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        const version = await this.versionRepo.findOne({ where: { id: versionId, documentId } });
        if (!version)
            throw new common_1.NotFoundException('Version not found');
        await this.versionRepo.update({ documentId }, { isCurrent: false });
        doc.currentVersionNumber += 1;
        doc.fileUrl = version.fileUrl;
        doc.fileName = version.fileName;
        doc.mimeType = version.mimeType;
        doc.fileSize = version.fileSize;
        doc.updatedBy = userId;
        const newVersion = await this.createVersion(doc, userId, version.fileUrl, version.fileName, version.mimeType, version.fileSize, `Restored from version ${version.versionNumber}`);
        const saved = await this.docRepo.save(doc);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_RESTORED, targetType: 'document_version', targetId: documentId, meta: { restoredVersionId: versionId } });
        return saved;
    }
    async getDashboardStats(tenantId, userId) {
        const recentlyViewedQb = this.accessLogRepo.createQueryBuilder('al')
            .where('al.tenantId = :tenantId', { tenantId })
            .orderBy('al.accessedAt', 'DESC')
            .take(5);
        if (userId) {
            recentlyViewedQb.andWhere('al.userId = :userId', { userId });
        }
        const [total, pendingApproval, draft, approved, recentlyUpdated, expiringSoon, recentlyViewed] = await Promise.all([
            this.docRepo.count({ where: { tenantId } }),
            this.docRepo.count({ where: { tenantId, documentStatus: document_entity_1.DocumentStatus.PENDING_APPROVAL } }),
            this.docRepo.count({ where: { tenantId, documentStatus: document_entity_1.DocumentStatus.DRAFT } }),
            this.docRepo.count({ where: { tenantId, documentStatus: document_entity_1.DocumentStatus.APPROVED } }),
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
    async createVersion(doc, userId, fileUrl, fileName, mimeType, fileSize, changeLog) {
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
    async indexDocument(doc) {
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
    async notifyStatusChange(doc, tenantId, actorId, newStatus, comment) {
        const recipients = [];
        if (newStatus === document_entity_1.DocumentStatus.PENDING_APPROVAL && doc.approverId)
            recipients.push(doc.approverId);
        if (newStatus === document_entity_1.DocumentStatus.UNDER_REVIEW && doc.reviewerId)
            recipients.push(doc.reviewerId);
        if ((newStatus === document_entity_1.DocumentStatus.APPROVED || newStatus === document_entity_1.DocumentStatus.REJECTED) && doc.ownerId)
            recipients.push(doc.ownerId);
        await Promise.all(recipients
            .filter((r) => r !== actorId)
            .map((userId) => this.notificationsService.send({
            tenantId,
            userId,
            title: `Document ${newStatus.replace('_', ' ')}: ${doc.title}`,
            message: comment || `Document "${doc.title}" (${doc.documentNumber}) status changed to ${newStatus}.`,
            type: newStatus === document_entity_1.DocumentStatus.REJECTED ? notification_interface_1.NotificationType.WARNING : notification_interface_1.NotificationType.INFO,
            channel: notification_interface_1.NotificationChannel.IN_APP,
            link: `/documents/${doc.id}`,
        })));
    }
    async notifyExpiringDocuments(tenantId) {
        const soon = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        const docs = await this.docRepo.createQueryBuilder('d')
            .where('d.tenantId = :tenantId', { tenantId })
            .andWhere('d.expiryDate IS NOT NULL')
            .andWhere('d.expiryDate <= :soon', { soon })
            .andWhere('d.expiryDate > :now', { now: new Date() })
            .andWhere('d.documentStatus != :archived', { archived: document_entity_1.DocumentStatus.ARCHIVED })
            .getMany();
        for (const doc of docs) {
            if (doc.ownerId) {
                await this.notificationsService.send({
                    tenantId,
                    userId: doc.ownerId,
                    title: `Document Expiring Soon: ${doc.title}`,
                    message: `Document "${doc.title}" (${doc.documentNumber}) expires on ${doc.expiryDate?.toDateString()}.`,
                    type: notification_interface_1.NotificationType.WARNING,
                    channel: notification_interface_1.NotificationChannel.IN_APP,
                    link: `/documents/${doc.id}`,
                });
            }
        }
    }
    async count(tenantId) {
        return this.docRepo.count({ where: { tenantId } });
    }
};
exports.DocumentsService = DocumentsService;
exports.DocumentsService = DocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(document_entity_1.Document)),
    __param(1, (0, typeorm_1.InjectRepository)(document_folder_entity_1.DocumentFolder)),
    __param(2, (0, typeorm_1.InjectRepository)(document_version_entity_1.DocumentVersion)),
    __param(3, (0, typeorm_1.InjectRepository)(document_access_log_entity_1.DocumentAccessLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        numbering_service_1.NumberingService,
        activity_log_service_1.ActivityLogService,
        search_service_1.SearchService,
        notifications_service_1.NotificationsService])
], DocumentsService);
//# sourceMappingURL=documents.service.js.map