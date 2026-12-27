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
exports.ComplianceRequirement = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../common/entities/base.entity");
const compliance_framework_entity_1 = require("./compliance-framework.entity");
const control_requirement_entity_1 = require("./control-requirement.entity");
let ComplianceRequirement = class ComplianceRequirement extends base_entity_1.TenantAwareEntity {
    frameworkId;
    framework;
    code;
    title;
    description;
    category;
    complianceStatus;
    controlMappings;
};
exports.ComplianceRequirement = ComplianceRequirement;
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ComplianceRequirement.prototype, "frameworkId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => compliance_framework_entity_1.ComplianceFramework, (framework) => framework.requirements, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'frameworkId' }),
    __metadata("design:type", compliance_framework_entity_1.ComplianceFramework)
], ComplianceRequirement.prototype, "framework", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], ComplianceRequirement.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], ComplianceRequirement.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ComplianceRequirement.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], ComplianceRequirement.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, default: 'not_assessed' }),
    __metadata("design:type", String)
], ComplianceRequirement.prototype, "complianceStatus", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => control_requirement_entity_1.ControlRequirement, (cr) => cr.requirement),
    __metadata("design:type", Array)
], ComplianceRequirement.prototype, "controlMappings", void 0);
exports.ComplianceRequirement = ComplianceRequirement = __decorate([
    (0, typeorm_1.Index)(['tenantId', 'frameworkId', 'code'], { unique: true }),
    (0, typeorm_1.Entity)('compliance_requirements')
], ComplianceRequirement);
//# sourceMappingURL=compliance-requirement.entity.js.map