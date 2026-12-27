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
exports.InternsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const intern_entity_1 = require("../entities/intern.entity");
const activity_log_service_1 = require("../../activity-log/activity-log.service");
const interfaces_1 = require("../../common/interfaces");
let InternsService = class InternsService {
    internRepo;
    activityLogService;
    constructor(internRepo, activityLogService) {
        this.internRepo = internRepo;
        this.activityLogService = activityLogService;
    }
    async create(tenantId, userId, dto) {
        const intern = this.internRepo.create({
            ...dto,
            tenantId,
            createdBy: userId,
            updatedBy: userId,
        });
        const saved = await this.internRepo.save(intern);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_CREATED, targetType: 'intern', targetId: saved.id, meta: { internName: saved.internName } });
        return saved;
    }
    async findAll(tenantId) {
        return this.internRepo.find({
            where: { tenantId },
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(id, tenantId) {
        const intern = await this.internRepo.findOne({
            where: { id, tenantId },
        });
        if (!intern) {
            throw new common_1.NotFoundException('Intern not found');
        }
        return intern;
    }
    async update(id, tenantId, userId, dto) {
        const intern = await this.findOne(id, tenantId);
        Object.assign(intern, {
            ...dto,
            updatedBy: userId,
        });
        const saved = await this.internRepo.save(intern);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_UPDATED, targetType: 'intern', targetId: saved.id });
        return saved;
    }
    async remove(id, tenantId, userId) {
        const intern = await this.findOne(id, tenantId);
        await this.internRepo.softRemove(intern);
        await this.activityLogService.logEvent({ tenantId, userId, action: interfaces_1.ActivityEvent.RECORD_ARCHIVED, targetType: 'intern', targetId: id });
    }
    async count(tenantId) {
        return this.internRepo.count({ where: { tenantId } });
    }
    async countActive(tenantId) {
        return this.internRepo.count({ where: { tenantId, internshipStatus: intern_entity_1.InternshipStatus.ACTIVE } });
    }
    async getDashboardStats(tenantId) {
        const [active, completed, pendingCertificates] = await Promise.all([
            this.internRepo.count({ where: { tenantId, internshipStatus: intern_entity_1.InternshipStatus.ACTIVE } }),
            this.internRepo.count({ where: { tenantId, internshipStatus: intern_entity_1.InternshipStatus.COMPLETED } }),
            this.internRepo.count({ where: { tenantId, certificateStatus: intern_entity_1.CertificateStatus.PENDING } }),
        ]);
        return { active, completed, pendingCertificates };
    }
};
exports.InternsService = InternsService;
exports.InternsService = InternsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(intern_entity_1.Intern)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        activity_log_service_1.ActivityLogService])
], InternsService);
//# sourceMappingURL=interns.service.js.map