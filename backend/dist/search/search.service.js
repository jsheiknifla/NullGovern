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
exports.SearchService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const search_index_entity_1 = require("./search-index.entity");
let SearchService = class SearchService {
    indexRepo;
    constructor(indexRepo) {
        this.indexRepo = indexRepo;
    }
    async index(doc) {
        let record = await this.indexRepo.findOne({ where: { id: doc.id } });
        if (record) {
            Object.assign(record, doc);
        }
        else {
            record = this.indexRepo.create({ ...doc });
        }
        await this.indexRepo.save(record);
    }
    async remove(id, tenantId) {
        await this.indexRepo.delete({ id, tenantId });
    }
    async search(query) {
        const { q, tenantId, modules, page = 1, limit = 20 } = query;
        const qb = this.indexRepo
            .createQueryBuilder('si')
            .where('si.tenantId = :tenantId', { tenantId })
            .andWhere('(si.title ILIKE :q OR si.description ILIKE :q)', { q: `%${q}%` });
        if (modules?.length) {
            qb.andWhere('si.module IN (:...modules)', { modules });
        }
        qb.orderBy('si.updatedAt', 'DESC').skip((page - 1) * limit).take(limit);
        const [items, total] = await qb.getManyAndCount();
        return { items: items, total };
    }
};
exports.SearchService = SearchService;
exports.SearchService = SearchService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(search_index_entity_1.SearchIndex)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], SearchService);
//# sourceMappingURL=search.service.js.map