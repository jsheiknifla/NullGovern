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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
const dto_1 = require("../common/dto");
let UsersService = class UsersService {
    userRepo;
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async create(dto, tenantId, createdBy) {
        const user = this.userRepo.create({
            ...dto,
            passwordHash: dto.password,
            tenantId,
            createdBy,
        });
        return this.userRepo.save(user);
    }
    async findAll(tenantId, pagination) {
        const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'DESC', search } = pagination;
        const qb = this.userRepo
            .createQueryBuilder('user')
            .where('user.tenantId = :tenantId', { tenantId });
        if (search) {
            qb.andWhere('(user.firstName ILIKE :s OR user.lastName ILIKE :s OR user.email ILIKE :s)', { s: `%${search}%` });
        }
        qb.orderBy(`user.${sortBy}`, sortOrder)
            .skip((page - 1) * limit)
            .take(limit);
        const [data, total] = await qb.getManyAndCount();
        return new dto_1.PaginatedResponseDto(data, total, page, limit);
    }
    async findById(id, tenantId) {
        const user = await this.userRepo.findOne({ where: { id, tenantId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async findByIdGlobal(id) {
        return this.userRepo.findOne({ where: { id } });
    }
    async findByEmail(email) {
        return this.userRepo.findOne({ where: { email } });
    }
    async findByVerificationToken(token) {
        return this.userRepo.findOne({ where: { emailVerificationToken: token } });
    }
    async update(id, tenantId, dto, updatedBy) {
        const user = await this.findById(id, tenantId);
        Object.assign(user, dto, { updatedBy });
        return this.userRepo.save(user);
    }
    async updatePassword(id, passwordHash) {
        await this.userRepo.update(id, { passwordHash });
    }
    async updateLastLogin(id) {
        await this.userRepo.update(id, { lastLoginAt: new Date() });
    }
    async setVerificationToken(id, token) {
        await this.userRepo.update(id, { emailVerificationToken: token });
    }
    async markEmailVerified(id) {
        await this.userRepo.update(id, { emailVerified: true, emailVerificationToken: null });
    }
    async softDelete(id, tenantId) {
        const user = await this.findById(id, tenantId);
        await this.userRepo.softRemove(user);
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map