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
exports.Control = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../common/entities/base.entity");
const control_requirement_entity_1 = require("./control-requirement.entity");
const control_evidence_entity_1 = require("./control-evidence.entity");
const control_assessment_entity_1 = require("./control-assessment.entity");
let Control = class Control extends base_entity_1.TenantAwareEntity {
    controlCode;
    title;
    description;
    controlType;
    implementationStatus;
    ownerId;
    requirementMappings;
    evidence;
    assessments;
};
exports.Control = Control;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], Control.prototype, "controlCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], Control.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Control.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Control.prototype, "controlType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, default: 'planned' }),
    __metadata("design:type", String)
], Control.prototype, "implementationStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Control.prototype, "ownerId", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => control_requirement_entity_1.ControlRequirement, (cr) => cr.control),
    __metadata("design:type", Array)
], Control.prototype, "requirementMappings", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => control_evidence_entity_1.ControlEvidence, (ev) => ev.control),
    __metadata("design:type", Array)
], Control.prototype, "evidence", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => control_assessment_entity_1.ControlAssessment, (assessment) => assessment.control),
    __metadata("design:type", Array)
], Control.prototype, "assessments", void 0);
exports.Control = Control = __decorate([
    (0, typeorm_1.Index)(['tenantId', 'controlCode'], { unique: true }),
    (0, typeorm_1.Entity)('compliance_controls')
], Control);
//# sourceMappingURL=control.entity.js.map