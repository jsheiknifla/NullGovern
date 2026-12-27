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
exports.InternsController = void 0;
const common_1 = require("@nestjs/common");
const interns_service_1 = require("../services/interns.service");
const intern_dto_1 = require("../dto/intern.dto");
const guards_1 = require("../../common/guards");
const interceptors_1 = require("../../common/interceptors");
const decorators_1 = require("../../common/decorators");
let InternsController = class InternsController {
    internsService;
    constructor(internsService) {
        this.internsService = internsService;
    }
    create(user, dto) {
        return this.internsService.create(user.tenantId, user.userId, dto);
    }
    getDashboardStats(user) {
        return this.internsService.getDashboardStats(user.tenantId);
    }
    findAll(user) {
        return this.internsService.findAll(user.tenantId);
    }
    findOne(id, user) {
        return this.internsService.findOne(id, user.tenantId);
    }
    update(id, user, dto) {
        return this.internsService.update(id, user.tenantId, user.userId, dto);
    }
    remove(id, user) {
        return this.internsService.remove(id, user.tenantId, user.userId);
    }
};
exports.InternsController = InternsController;
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('interns:create'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, intern_dto_1.CreateInternDto]),
    __metadata("design:returntype", void 0)
], InternsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('dashboard/stats'),
    (0, decorators_1.RequirePermissions)('interns:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InternsController.prototype, "getDashboardStats", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('interns:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InternsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, decorators_1.RequirePermissions)('interns:view'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], InternsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, decorators_1.RequirePermissions)('interns:edit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, intern_dto_1.UpdateInternDto]),
    __metadata("design:returntype", void 0)
], InternsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, decorators_1.RequirePermissions)('interns:delete'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], InternsController.prototype, "remove", null);
exports.InternsController = InternsController = __decorate([
    (0, common_1.Controller)('api/v1/interns'),
    (0, common_1.UseInterceptors)(interceptors_1.TenantInterceptor),
    (0, common_1.UseGuards)(guards_1.PermissionsGuard),
    __metadata("design:paramtypes", [interns_service_1.InternsService])
], InternsController);
//# sourceMappingURL=interns.controller.js.map