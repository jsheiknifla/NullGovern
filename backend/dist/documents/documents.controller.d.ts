import { DocumentsService } from './documents.service';
import { CreateDocumentDto, UpdateDocumentDto, UpdateDocumentStatusDto, MoveDocumentDto, DocumentQueryDto } from './dto/document.dto';
import { CreateFolderDto, UpdateFolderDto } from './dto/folder.dto';
import type { AuthenticatedUser } from '../common/interfaces';
export declare class DocumentsController {
    private readonly documentsService;
    constructor(documentsService: DocumentsService);
    getDashboard(user: AuthenticatedUser): Promise<{
        total: number;
        pendingApproval: number;
        draft: number;
        approved: number;
        recentlyUpdated: import("./entities/document.entity").Document[];
        expiringSoon: import("./entities/document.entity").Document[];
        recentlyViewed: import("./entities/document-access-log.entity").DocumentAccessLog[];
    }>;
    getFolderTree(user: AuthenticatedUser): Promise<import("./entities/document-folder.entity").DocumentFolder[]>;
    getFolders(user: AuthenticatedUser, parentId?: string): Promise<import("./entities/document-folder.entity").DocumentFolder[]>;
    createFolder(user: AuthenticatedUser, dto: CreateFolderDto): Promise<import("./entities/document-folder.entity").DocumentFolder>;
    updateFolder(id: string, user: AuthenticatedUser, dto: UpdateFolderDto): Promise<import("./entities/document-folder.entity").DocumentFolder>;
    deleteFolder(id: string, user: AuthenticatedUser): Promise<void>;
    findAll(user: AuthenticatedUser, query: DocumentQueryDto): Promise<{
        data: import("./entities/document.entity").Document[];
        total: number;
    }>;
    create(user: AuthenticatedUser, dto: CreateDocumentDto): Promise<import("./entities/document.entity").Document>;
    findOne(id: string, user: AuthenticatedUser): Promise<import("./entities/document.entity").Document>;
    update(id: string, user: AuthenticatedUser, dto: UpdateDocumentDto): Promise<import("./entities/document.entity").Document>;
    updateStatus(id: string, user: AuthenticatedUser, dto: UpdateDocumentStatusDto): Promise<import("./entities/document.entity").Document>;
    move(id: string, user: AuthenticatedUser, dto: MoveDocumentDto): Promise<import("./entities/document.entity").Document>;
    copy(id: string, user: AuthenticatedUser): Promise<import("./entities/document.entity").Document>;
    archive(id: string, user: AuthenticatedUser): Promise<import("./entities/document.entity").Document>;
    restore(id: string, user: AuthenticatedUser): Promise<import("./entities/document.entity").Document>;
    softDelete(id: string, user: AuthenticatedUser): Promise<void>;
    trackDownload(id: string, user: AuthenticatedUser): Promise<void>;
    getVersions(id: string, user: AuthenticatedUser): Promise<import("./entities/document-version.entity").DocumentVersion[]>;
    restoreVersion(id: string, versionId: string, user: AuthenticatedUser): Promise<import("./entities/document.entity").Document>;
}
