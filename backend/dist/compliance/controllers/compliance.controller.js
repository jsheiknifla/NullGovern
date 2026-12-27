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
exports.ComplianceController = void 0;
const common_1 = require("@nestjs/common");
const guards_1 = require("../../common/guards");
const interceptors_1 = require("../../common/interceptors");
const decorators_1 = require("../../common/decorators");
const compliance_service_1 = require("../services/compliance.service");
const framework_dto_1 = require("../dto/framework.dto");
const requirement_dto_1 = require("../dto/requirement.dto");
const control_dto_1 = require("../dto/control.dto");
let ComplianceController = class ComplianceController {
    complianceService;
    constructor(complianceService) {
        this.complianceService = complianceService;
    }
    createFramework(user, dto) {
        return this.complianceService.createFramework(user.tenantId, user.userId, dto);
    }
    findFrameworks(user, query) {
        return this.complianceService.findFrameworks(user.tenantId, query);
    }
    findFramework(id, user) {
        return this.complianceService.findFramework(id, user.tenantId);
    }
    updateFramework(id, user, dto) {
        return this.complianceService.updateFramework(id, user.tenantId, user.userId, dto);
    }
    deleteFramework(id, user) {
        return this.complianceService.deleteFramework(id, user.tenantId, user.userId);
    }
    createRequirement(user, dto) {
        return this.complianceService.createRequirement(user.tenantId, user.userId, dto);
    }
    findRequirements(user, query) {
        return this.complianceService.findRequirements(user.tenantId, query);
    }
    findRequirement(id, user) {
        return this.complianceService.findRequirement(id, user.tenantId);
    }
    updateRequirement(id, user, dto) {
        return this.complianceService.updateRequirement(id, user.tenantId, user.userId, dto);
    }
    deleteRequirement(id, user) {
        return this.complianceService.deleteRequirement(id, user.tenantId, user.userId);
    }
    createControl(user, dto) {
        return this.complianceService.createControl(user.tenantId, user.userId, dto);
    }
    findControls(user, query) {
        return this.complianceService.findControls(user.tenantId, query);
    }
    findControl(id, user) {
        return this.complianceService.findControl(id, user.tenantId);
    }
    updateControl(id, user, dto) {
        return this.complianceService.updateControl(id, user.tenantId, user.userId, dto);
    }
    deleteControl(id, user) {
        return this.complianceService.deleteControl(id, user.tenantId, user.userId);
    }
};
exports.ComplianceController = ComplianceController;
__decorate([
    (0, common_1.Post)('frameworks'),
    (0, decorators_1.RequirePermissions)('Compliance.Framework.Create'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, framework_dto_1.CreateFrameworkDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "createFramework", null);
__decorate([
    (0, common_1.Get)('frameworks'),
    (0, decorators_1.RequirePermissions)('Compliance.Framework.View'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, framework_dto_1.FrameworkQueryDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "findFrameworks", null);
__decorate([
    (0, common_1.Get)('frameworks/:id'),
    (0, decorators_1.RequirePermissions)('Compliance.Framework.View'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "findFramework", null);
__decorate([
    (0, common_1.Put)('frameworks/:id'),
    (0, decorators_1.RequirePermissions)('Compliance.Framework.Update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, framework_dto_1.UpdateFrameworkDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "updateFramework", null);
__decorate([
    (0, common_1.Delete)('frameworks/:id'),
    (0, decorators_1.RequirePermissions)('Compliance.Framework.Delete'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "deleteFramework", null);
__decorate([
    (0, common_1.Post)('requirements'),
    (0, decorators_1.RequirePermissions)('Compliance.Requirement.Create'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, requirement_dto_1.CreateRequirementDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "createRequirement", null);
__decorate([
    (0, common_1.Get)('requirements'),
    (0, decorators_1.RequirePermissions)('Compliance.Requirement.View'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, requirement_dto_1.RequirementQueryDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "findRequirements", null);
__decorate([
    (0, common_1.Get)('requirements/:id'),
    (0, decorators_1.RequirePermissions)('Compliance.Requirement.View'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "findRequirement", null);
__decorate([
    (0, common_1.Put)('requirements/:id'),
    (0, decorators_1.RequirePermissions)('Compliance.Requirement.Update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, requirement_dto_1.UpdateRequirementDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "updateRequirement", null);
__decorate([
    (0, common_1.Delete)('requirements/:id'),
    (0, decorators_1.RequirePermissions)('Compliance.Requirement.Delete'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "deleteRequirement", null);
__decorate([
    (0, common_1.Post)('controls'),
    (0, decorators_1.RequirePermissions)('Compliance.Control.Create'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, control_dto_1.CreateControlDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "createControl", null);
__decorate([
    (0, common_1.Get)('controls'),
    (0, decorators_1.RequirePermissions)('Compliance.Control.View'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, control_dto_1.ControlQueryDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "findControls", null);
__decorate([
    (0, common_1.Get)('controls/:id'),
    (0, decorators_1.RequirePermissions)('Compliance.Control.View'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "findControl", null);
__decorate([
    (0, common_1.Put)('controls/:id'),
    (0, decorators_1.RequirePermissions)('Compliance.Control.Update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, control_dto_1.UpdateControlDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "updateControl", null);
__decorate([
    (0, common_1.Delete)('controls/:id'),
    (0, decorators_1.RequirePermissions)('Compliance.Control.Delete'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "deleteControl", null);
exports.ComplianceController = ComplianceController = __decorate([
    (0, common_1.UseGuards)(guards_1.PermissionsGuard),
    (0, common_1.UseInterceptors)(interceptors_1.TenantInterceptor),
    (0, common_1.Controller)('api/v1/compliance'),
    __metadata("design:paramtypes", [compliance_service_1.ComplianceService])
], ComplianceController);
//# sourceMappingURL=compliance.controller.js.map