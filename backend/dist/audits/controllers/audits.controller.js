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
exports.AuditsController = void 0;
const common_1 = require("@nestjs/common");
const audits_service_1 = require("../services/audits.service");
const audit_dto_1 = require("../dto/audit.dto");
const audit_finding_dto_1 = require("../dto/audit-finding.dto");
const guards_1 = require("../../common/guards");
const interceptors_1 = require("../../common/interceptors");
const decorators_1 = require("../../common/decorators");
let AuditsController = class AuditsController {
    auditsService;
    constructor(auditsService) {
        this.auditsService = auditsService;
    }
    getDashboardStats(user) {
        return this.auditsService.getDashboardStats(user.tenantId);
    }
    async export(user, query, res) {
        const csv = await this.auditsService.exportAuditsCsv(user.tenantId, user.userId, query);
        res.attachment('audits-export.csv');
        return res.status(200).send(csv);
    }
    create(user, dto) {
        return this.auditsService.create(user.tenantId, user.userId, dto);
    }
    findAll(user, query) {
        return this.auditsService.findAll(user.tenantId, query);
    }
    findOne(id, user) {
        return this.auditsService.findOne(id, user.tenantId);
    }
    update(id, user, dto) {
        return this.auditsService.update(id, user.tenantId, user.userId, dto);
    }
    remove(id, user) {
        return this.auditsService.remove(id, user.tenantId, user.userId);
    }
    restore(id, user) {
        return this.auditsService.restore(id, user.tenantId, user.userId);
    }
    getFindings(auditId, user) {
        return this.auditsService.findFindings(auditId, user.tenantId);
    }
    createFinding(auditId, user, dto) {
        return this.auditsService.createFinding(auditId, user.tenantId, user.userId, dto);
    }
    updateFinding(auditId, findingId, user, dto) {
        return this.auditsService.updateFinding(auditId, findingId, user.tenantId, user.userId, dto);
    }
    removeFinding(auditId, findingId, user) {
        return this.auditsService.removeFinding(auditId, findingId, user.tenantId, user.userId);
    }
    restoreFinding(auditId, findingId, user) {
        return this.auditsService.restoreFinding(auditId, findingId, user.tenantId, user.userId);
    }
};
exports.AuditsController = AuditsController;
__decorate([
    (0, common_1.Get)('dashboard/stats'),
    (0, decorators_1.RequirePermissions)('Audit.View'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "getDashboardStats", null);
__decorate([
    (0, common_1.Get)('export'),
    (0, decorators_1.RequirePermissions)('Audit.Export'),
    (0, common_1.Header)('Content-Type', 'text/csv'),
    (0, common_1.Header)('Content-Disposition', 'attachment; filename="audits-export.csv"'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, audit_dto_1.AuditQueryDto, Object]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "export", null);
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('Audit.Create'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, audit_dto_1.CreateAuditDto]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('Audit.View'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, audit_dto_1.AuditQueryDto]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, decorators_1.RequirePermissions)('Audit.View'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, decorators_1.RequirePermissions)('Audit.Update'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, audit_dto_1.UpdateAuditDto]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, decorators_1.RequirePermissions)('Audit.Delete'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/restore'),
    (0, decorators_1.RequirePermissions)('Audit.Update'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "restore", null);
__decorate([
    (0, common_1.Get)(':auditId/findings'),
    (0, decorators_1.RequirePermissions)('Audit.View'),
    __param(0, (0, common_1.Param)('auditId', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "getFindings", null);
__decorate([
    (0, common_1.Post)(':auditId/findings'),
    (0, decorators_1.RequirePermissions)('Audit.Update'),
    __param(0, (0, common_1.Param)('auditId', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, audit_finding_dto_1.CreateAuditFindingDto]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "createFinding", null);
__decorate([
    (0, common_1.Put)(':auditId/findings/:findingId'),
    (0, decorators_1.RequirePermissions)('Audit.Update'),
    __param(0, (0, common_1.Param)('auditId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Param)('findingId', common_1.ParseUUIDPipe)),
    __param(2, (0, decorators_1.CurrentUser)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, audit_finding_dto_1.UpdateAuditFindingDto]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "updateFinding", null);
__decorate([
    (0, common_1.Delete)(':auditId/findings/:findingId'),
    (0, decorators_1.RequirePermissions)('Audit.Delete'),
    __param(0, (0, common_1.Param)('auditId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Param)('findingId', common_1.ParseUUIDPipe)),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "removeFinding", null);
__decorate([
    (0, common_1.Post)(':auditId/findings/:findingId/restore'),
    (0, decorators_1.RequirePermissions)('Audit.Update'),
    __param(0, (0, common_1.Param)('auditId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Param)('findingId', common_1.ParseUUIDPipe)),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], AuditsController.prototype, "restoreFinding", null);
exports.AuditsController = AuditsController = __decorate([
    (0, common_1.Controller)('api/v1/audits'),
    (0, common_1.UseInterceptors)(interceptors_1.TenantInterceptor),
    (0, common_1.UseGuards)(guards_1.PermissionsGuard),
    __metadata("design:paramtypes", [audits_service_1.AuditsService])
], AuditsController);
//# sourceMappingURL=audits.controller.js.map