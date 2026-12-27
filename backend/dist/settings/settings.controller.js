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
exports.SettingsController = void 0;
const common_1 = require("@nestjs/common");
const settings_service_1 = require("./settings.service");
const decorators_1 = require("../common/decorators");
const guards_1 = require("../common/guards");
const interceptors_1 = require("../common/interceptors");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class SettingEntryDto {
    key;
    value;
    group;
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettingEntryDto.prototype, "key", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettingEntryDto.prototype, "group", void 0);
class BulkSettingsDto {
    settings;
}
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => SettingEntryDto),
    __metadata("design:type", Array)
], BulkSettingsDto.prototype, "settings", void 0);
let SettingsController = class SettingsController {
    settingsService;
    constructor(settingsService) {
        this.settingsService = settingsService;
    }
    getAll(user) {
        return this.settingsService.getAll(user.tenantId);
    }
    getGroup(user, group) {
        return this.settingsService.getGroup(user.tenantId, group);
    }
    setBulk(user, dto) {
        return this.settingsService.setBulk(user.tenantId, dto.settings);
    }
};
exports.SettingsController = SettingsController;
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('settings:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SettingsController.prototype, "getAll", null);
__decorate([
    (0, common_1.Get)('group'),
    (0, decorators_1.RequirePermissions)('settings:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], SettingsController.prototype, "getGroup", null);
__decorate([
    (0, common_1.Put)(),
    (0, decorators_1.RequirePermissions)('settings:edit'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BulkSettingsDto]),
    __metadata("design:returntype", void 0)
], SettingsController.prototype, "setBulk", null);
exports.SettingsController = SettingsController = __decorate([
    (0, common_1.Controller)('api/v1/settings'),
    (0, common_1.UseInterceptors)(interceptors_1.TenantInterceptor),
    (0, common_1.UseGuards)(guards_1.PermissionsGuard),
    __metadata("design:paramtypes", [settings_service_1.SettingsService])
], SettingsController);
//# sourceMappingURL=settings.controller.js.map