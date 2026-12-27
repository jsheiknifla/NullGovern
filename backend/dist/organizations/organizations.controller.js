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
exports.OrganizationsController = void 0;
const common_1 = require("@nestjs/common");
const organizations_service_1 = require("./organizations.service");
const organization_dto_1 = require("./dto/organization.dto");
const decorators_1 = require("../common/decorators");
const guards_1 = require("../common/guards");
const interceptors_1 = require("../common/interceptors");
let OrganizationsController = class OrganizationsController {
    orgsService;
    constructor(orgsService) {
        this.orgsService = orgsService;
    }
    getCurrent(user) {
        return this.orgsService.findById(user.tenantId);
    }
    updateCurrent(user, dto) {
        return this.orgsService.update(user.tenantId, dto);
    }
    getMembers(user) {
        return this.orgsService.getOrgMembers(user.tenantId);
    }
    findOne(id) {
        return this.orgsService.findById(id);
    }
};
exports.OrganizationsController = OrganizationsController;
__decorate([
    (0, common_1.Get)('current'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrganizationsController.prototype, "getCurrent", null);
__decorate([
    (0, common_1.Put)('current'),
    (0, decorators_1.RequirePermissions)('organizations:edit'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, organization_dto_1.UpdateOrganizationDto]),
    __metadata("design:returntype", void 0)
], OrganizationsController.prototype, "updateCurrent", null);
__decorate([
    (0, common_1.Get)('current/members'),
    (0, decorators_1.RequirePermissions)('users:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrganizationsController.prototype, "getMembers", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, decorators_1.RequirePermissions)('organizations:view'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrganizationsController.prototype, "findOne", null);
exports.OrganizationsController = OrganizationsController = __decorate([
    (0, common_1.Controller)('api/v1/organizations'),
    (0, common_1.UseInterceptors)(interceptors_1.TenantInterceptor),
    (0, common_1.UseGuards)(guards_1.PermissionsGuard),
    __metadata("design:paramtypes", [organizations_service_1.OrganizationsService])
], OrganizationsController);
//# sourceMappingURL=organizations.controller.js.map