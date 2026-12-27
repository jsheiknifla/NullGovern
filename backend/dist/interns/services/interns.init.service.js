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
var InternsInitService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternsInitService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const intern_entity_1 = require("../entities/intern.entity");
let InternsInitService = InternsInitService_1 = class InternsInitService {
    internRepo;
    logger = new common_1.Logger(InternsInitService_1.name);
    constructor(internRepo) {
        this.internRepo = internRepo;
    }
    async onModuleInit() {
        try {
            await this.internRepo.query('TRUNCATE TABLE "interns" RESTART IDENTITY CASCADE');
            this.logger.log('Interns table truncated for clean schema synchronization.');
        }
        catch (err) {
            this.logger.warn(`Skipping interns truncate: ${err.message}`);
        }
    }
};
exports.InternsInitService = InternsInitService;
exports.InternsInitService = InternsInitService = InternsInitService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(intern_entity_1.Intern)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], InternsInitService);
//# sourceMappingURL=interns.init.service.js.map