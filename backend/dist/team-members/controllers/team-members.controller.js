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
exports.TeamMembersController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const uuid_1 = require("uuid");
const team_members_service_1 = require("../services/team-members.service");
const team_member_dto_1 = require("../dto/team-member.dto");
const guards_1 = require("../../common/guards");
const interceptors_1 = require("../../common/interceptors");
const decorators_1 = require("../../common/decorators");
let TeamMembersController = class TeamMembersController {
    teamMembersService;
    constructor(teamMembersService) {
        this.teamMembersService = teamMembersService;
    }
    create(user, dto) {
        return this.teamMembersService.create(user.tenantId, user.userId, dto);
    }
    findAll(user, query) {
        return this.teamMembersService.findAll(user.tenantId, query);
    }
    getDepartments(user) {
        return this.teamMembersService.getDepartments(user.tenantId);
    }
    findOne(id, user) {
        return this.teamMembersService.findOne(id, user.tenantId);
    }
    update(id, user, dto) {
        return this.teamMembersService.update(id, user.tenantId, user.userId, dto);
    }
    remove(id, user) {
        return this.teamMembersService.remove(id, user.tenantId, user.userId, user.roles);
    }
    hardDelete(id, user) {
        return this.teamMembersService.hardDelete(id, user.tenantId);
    }
    uploadProfilePhoto(id, file, user) {
        return this.teamMembersService.uploadProfilePhoto(user.tenantId, id, file);
    }
    getDashboardCount(user) {
        return this.teamMembersService.count(user.tenantId);
    }
};
exports.TeamMembersController = TeamMembersController;
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('team-members:create'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, team_member_dto_1.CreateTeamMemberDto]),
    __metadata("design:returntype", void 0)
], TeamMembersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('team-members:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, team_member_dto_1.TeamMemberQueryDto]),
    __metadata("design:returntype", void 0)
], TeamMembersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('departments'),
    (0, decorators_1.RequirePermissions)('team-members:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TeamMembersController.prototype, "getDepartments", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, decorators_1.RequirePermissions)('team-members:view'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], TeamMembersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, decorators_1.RequirePermissions)('team-members:edit'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, team_member_dto_1.UpdateTeamMemberDto]),
    __metadata("design:returntype", void 0)
], TeamMembersController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, decorators_1.RequirePermissions)('team-members:delete'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], TeamMembersController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, decorators_1.RequirePermissions)('team-members:hard-delete'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], TeamMembersController.prototype, "hardDelete", null);
__decorate([
    (0, common_1.Post)(':id/profile-photo'),
    (0, decorators_1.RequirePermissions)('team-members:edit'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.diskStorage)({
            destination: (req, file, cb) => {
                const tenantId = req.user?.tenantId;
                const uploadPath = `uploads/profile/${tenantId}`;
                cb(null, uploadPath);
            },
            filename: (req, file, cb) => {
                const ext = (0, path_1.extname)(file.originalname).toLowerCase();
                const filename = `${(0, uuid_1.v4)()}${ext}`;
                cb(null, filename);
            },
        }),
        fileFilter: (req, file, cb) => {
            const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
            const ext = (0, path_1.extname)(file.originalname).toLowerCase();
            if (allowed.includes(ext))
                cb(null, true);
            else
                cb(new Error('Invalid file type'), false);
        },
        limits: { fileSize: 5 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], TeamMembersController.prototype, "uploadProfilePhoto", null);
__decorate([
    (0, common_1.Get)('dashboard/count'),
    (0, decorators_1.RequirePermissions)('team-members:view'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TeamMembersController.prototype, "getDashboardCount", null);
exports.TeamMembersController = TeamMembersController = __decorate([
    (0, common_1.Controller)('api/v1/team-members'),
    (0, common_1.UseInterceptors)(interceptors_1.TenantInterceptor),
    (0, common_1.UseGuards)(guards_1.PermissionsGuard),
    __metadata("design:paramtypes", [team_members_service_1.TeamMembersService])
], TeamMembersController);
//# sourceMappingURL=team-members.controller.js.map