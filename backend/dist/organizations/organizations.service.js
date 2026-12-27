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
exports.OrganizationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const organization_entity_1 = require("./entities/organization.entity");
const user_organization_entity_1 = require("./entities/user-organization.entity");
let OrganizationsService = class OrganizationsService {
    orgRepo;
    userOrgRepo;
    constructor(orgRepo, userOrgRepo) {
        this.orgRepo = orgRepo;
        this.userOrgRepo = userOrgRepo;
    }
    async create(dto) {
        const org = this.orgRepo.create(dto);
        return this.orgRepo.save(org);
    }
    async findById(id) {
        const org = await this.orgRepo.findOne({ where: { id } });
        if (!org)
            throw new common_1.NotFoundException('Organization not found');
        return org;
    }
    async update(id, dto) {
        const org = await this.findById(id);
        Object.assign(org, dto);
        return this.orgRepo.save(org);
    }
    async addUserToOrg(userId, orgId, roleId) {
        const mapping = this.userOrgRepo.create({ userId, orgId, roleId });
        return this.userOrgRepo.save(mapping);
    }
    async getUserOrgs(userId) {
        return this.userOrgRepo.find({
            where: { userId },
            relations: ['organization'],
        });
    }
    async getOrgMembers(orgId) {
        return this.userOrgRepo.find({
            where: { orgId },
            relations: ['user'],
        });
    }
    async removeUserFromOrg(userId, orgId) {
        await this.userOrgRepo.delete({ userId, orgId });
    }
};
exports.OrganizationsService = OrganizationsService;
exports.OrganizationsService = OrganizationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __param(1, (0, typeorm_1.InjectRepository)(user_organization_entity_1.UserOrganization)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], OrganizationsService);
//# sourceMappingURL=organizations.service.js.map