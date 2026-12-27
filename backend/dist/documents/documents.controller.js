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
exports.DocumentsController = void 0;
const common_1 = require("@nestjs/common");
const documents_service_1 = require("./documents.service");
const document_dto_1 = require("./dto/document.dto");
const folder_dto_1 = require("./dto/folder.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const permissions_guard_1 = require("../common/guards/permissions.guard");
const decorators_1 = require("../common/decorators");
let DocumentsController = class DocumentsController {
    documentsService;
    constructor(documentsService) {
        this.documentsService = documentsService;
    }
    getDashboard(user) {
        return this.documentsService.getDashboardStats(user.tenantId, user.userId);
    }
    getFolderTree(user) {
        return this.documentsService.getFolderTree(user.tenantId);
    }
    getFolders(user, parentId) {
        return this.documentsService.getFolders(user.tenantId, parentId);
    }
    createFolder(user, dto) {
        return this.documentsService.createFolder(user.tenantId, user.userId, dto);
    }
    updateFolder(id, user, dto) {
        return this.documentsService.updateFolder(id, user.tenantId, user.userId, dto);
    }
    deleteFolder(id, user) {
        return this.documentsService.deleteFolder(id, user.tenantId, user.userId);
    }
    findAll(user, query) {
        return this.documentsService.findAll(user.tenantId, query);
    }
    create(user, dto) {
        return this.documentsService.create(user.tenantId, user.userId, dto);
    }
    findOne(id, user) {
        return this.documentsService.findOne(id, user.tenantId, user.userId);
    }
    update(id, user, dto) {
        return this.documentsService.update(id, user.tenantId, user.userId, dto);
    }
    updateStatus(id, user, dto) {
        return this.documentsService.updateStatus(id, user.tenantId, user.userId, dto);
    }
    move(id, user, dto) {
        return this.documentsService.move(id, user.tenantId, user.userId, dto);
    }
    copy(id, user) {
        return this.documentsService.copy(id, user.tenantId, user.userId);
    }
    archive(id, user) {
        return this.documentsService.archive(id, user.tenantId, user.userId);
    }
    restore(id, user) {
        return this.documentsService.restore(id, user.tenantId, user.userId);
    }
    softDelete(id, user) {
        return this.documentsService.softDelete(id, user.tenantId, user.userId);
    }
    trackDownload(id, user) {
        return this.documentsService.trackDownload(id, user.tenantId, user.userId);
    }
    getVersions(id, user) {
        return this.documentsService.getVersions(id, user.tenantId);
    }
    restoreVersion(id, versionId, user) {
        return this.documentsService.restoreVersion(id, versionId, user.tenantId, user.userId);
    }
};
exports.DocumentsController = DocumentsController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, decorators_1.RequirePermissions)('documents:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('folders/tree'),
    (0, decorators_1.RequirePermissions)('documents:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "getFolderTree", null);
__decorate([
    (0, common_1.Get)('folders'),
    (0, decorators_1.RequirePermissions)('documents:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('parentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "getFolders", null);
__decorate([
    (0, common_1.Post)('folders'),
    (0, decorators_1.RequirePermissions)('documents:create'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, folder_dto_1.CreateFolderDto]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "createFolder", null);
__decorate([
    (0, common_1.Put)('folders/:id'),
    (0, decorators_1.RequirePermissions)('documents:edit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, folder_dto_1.UpdateFolderDto]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "updateFolder", null);
__decorate([
    (0, common_1.Delete)('folders/:id'),
    (0, decorators_1.RequirePermissions)('documents:delete'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "deleteFolder", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('documents:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, document_dto_1.DocumentQueryDto]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('documents:create'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, document_dto_1.CreateDocumentDto]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, decorators_1.RequirePermissions)('documents:view'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, decorators_1.RequirePermissions)('documents:edit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, document_dto_1.UpdateDocumentDto]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, decorators_1.RequirePermissions)('documents:edit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, document_dto_1.UpdateDocumentStatusDto]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Patch)(':id/move'),
    (0, decorators_1.RequirePermissions)('documents:edit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, document_dto_1.MoveDocumentDto]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "move", null);
__decorate([
    (0, common_1.Post)(':id/copy'),
    (0, decorators_1.RequirePermissions)('documents:create'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "copy", null);
__decorate([
    (0, common_1.Patch)(':id/archive'),
    (0, decorators_1.RequirePermissions)('documents:edit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "archive", null);
__decorate([
    (0, common_1.Patch)(':id/restore'),
    (0, decorators_1.RequirePermissions)('documents:edit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "restore", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, decorators_1.RequirePermissions)('documents:delete'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "softDelete", null);
__decorate([
    (0, common_1.Post)(':id/download'),
    (0, decorators_1.RequirePermissions)('documents:download'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "trackDownload", null);
__decorate([
    (0, common_1.Get)(':id/versions'),
    (0, decorators_1.RequirePermissions)('documents:view'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "getVersions", null);
__decorate([
    (0, common_1.Post)(':id/versions/:versionId/restore'),
    (0, decorators_1.RequirePermissions)('documents:edit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('versionId')),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], DocumentsController.prototype, "restoreVersion", null);
exports.DocumentsController = DocumentsController = __decorate([
    (0, common_1.Controller)('api/v1/documents'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, permissions_guard_1.PermissionsGuard),
    __metadata("design:paramtypes", [documents_service_1.DocumentsService])
], DocumentsController);
//# sourceMappingURL=documents.controller.js.map