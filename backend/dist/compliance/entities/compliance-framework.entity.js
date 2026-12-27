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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComplianceFramework = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../common/entities/base.entity");
const compliance_requirement_entity_1 = require("./compliance-requirement.entity");
let ComplianceFramework = class ComplianceFramework extends base_entity_1.TenantAwareEntity {
    name;
    description;
    frameworkVersion;
    requirements;
};
exports.ComplianceFramework = ComplianceFramework;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], ComplianceFramework.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ComplianceFramework.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", String)
], ComplianceFramework.prototype, "frameworkVersion", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => compliance_requirement_entity_1.ComplianceRequirement, (req) => req.framework),
    __metadata("design:type", Array)
], ComplianceFramework.prototype, "requirements", void 0);
exports.ComplianceFramework = ComplianceFramework = __decorate([
    (0, typeorm_1.Index)(['tenantId', 'name'], { unique: true }),
    (0, typeorm_1.Entity)('compliance_frameworks')
], ComplianceFramework);
//# sourceMappingURL=compliance-framework.entity.js.map