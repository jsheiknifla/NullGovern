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
exports.SettingsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const settings_entity_1 = require("./settings.entity");
let SettingsService = class SettingsService {
    settingRepo;
    constructor(settingRepo) {
        this.settingRepo = settingRepo;
    }
    async get(tenantId, key) {
        const s = await this.settingRepo.findOne({ where: { tenantId, key } });
        return s?.value ?? null;
    }
    async getGroup(tenantId, group) {
        const settings = await this.settingRepo.find({ where: { tenantId, group } });
        return Object.fromEntries(settings.map((s) => [s.key, s.value]));
    }
    async getAll(tenantId) {
        return this.settingRepo.find({ where: { tenantId } });
    }
    async set(tenantId, key, value, group = 'general', type = 'string') {
        let setting = await this.settingRepo.findOne({ where: { tenantId, key } });
        if (setting) {
            setting.value = value;
        }
        else {
            setting = this.settingRepo.create({ tenantId, key, value, group, type });
        }
        return this.settingRepo.save(setting);
    }
    async setBulk(tenantId, entries) {
        await Promise.all(entries.map((e) => this.set(tenantId, e.key, e.value, e.group)));
    }
};
exports.SettingsService = SettingsService;
exports.SettingsService = SettingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(settings_entity_1.Setting)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], SettingsService);
//# sourceMappingURL=settings.service.js.map