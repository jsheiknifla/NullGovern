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
exports.NumberingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const record_numbering_entity_1 = require("./entities/record-numbering.entity");
let NumberingService = class NumberingService {
    numberingRepo;
    constructor(numberingRepo) {
        this.numberingRepo = numberingRepo;
    }
    async generateNextNumber(tenantId, prefix) {
        let record = await this.numberingRepo.findOne({ where: { tenantId, prefix } });
        if (!record) {
            record = this.numberingRepo.create({ tenantId, prefix });
            await this.numberingRepo.save(record);
        }
        const currentNumber = record.nextNumber;
        record.nextNumber += 1;
        await this.numberingRepo.save(record);
        const paddedNumber = currentNumber.toString().padStart(record.padding, '0');
        return `${prefix}-${paddedNumber}`;
    }
};
exports.NumberingService = NumberingService;
exports.NumberingService = NumberingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(record_numbering_entity_1.RecordNumbering)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NumberingService);
//# sourceMappingURL=numbering.service.js.map