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
exports.ControlRequirement = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../common/entities/base.entity");
const control_entity_1 = require("./control.entity");
const compliance_requirement_entity_1 = require("./compliance-requirement.entity");
let ControlRequirement = class ControlRequirement extends base_entity_1.TenantAwareEntity {
    controlId;
    control;
    requirementId;
    requirement;
    notes;
};
exports.ControlRequirement = ControlRequirement;
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ControlRequirement.prototype, "controlId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => control_entity_1.Control, (control) => control.requirementMappings, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'controlId' }),
    __metadata("design:type", control_entity_1.Control)
], ControlRequirement.prototype, "control", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ControlRequirement.prototype, "requirementId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => compliance_requirement_entity_1.ComplianceRequirement, (requirement) => requirement.controlMappings, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'requirementId' }),
    __metadata("design:type", compliance_requirement_entity_1.ComplianceRequirement)
], ControlRequirement.prototype, "requirement", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ControlRequirement.prototype, "notes", void 0);
exports.ControlRequirement = ControlRequirement = __decorate([
    (0, typeorm_1.Index)(['tenantId', 'controlId', 'requirementId'], { unique: true }),
    (0, typeorm_1.Entity)('compliance_control_requirements')
], ControlRequirement);
//# sourceMappingURL=control-requirement.entity.js.map