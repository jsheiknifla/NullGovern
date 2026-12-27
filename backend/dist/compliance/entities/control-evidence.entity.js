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
exports.ControlEvidence = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../common/entities/base.entity");
const control_entity_1 = require("./control.entity");
let ControlEvidence = class ControlEvidence extends base_entity_1.TenantAwareEntity {
    controlId;
    control;
    title;
    description;
    fileUrl;
    collectedAt;
};
exports.ControlEvidence = ControlEvidence;
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ControlEvidence.prototype, "controlId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => control_entity_1.Control, (control) => control.evidence, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'controlId' }),
    __metadata("design:type", control_entity_1.Control)
], ControlEvidence.prototype, "control", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], ControlEvidence.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ControlEvidence.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", String)
], ControlEvidence.prototype, "fileUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], ControlEvidence.prototype, "collectedAt", void 0);
exports.ControlEvidence = ControlEvidence = __decorate([
    (0, typeorm_1.Entity)('compliance_control_evidence')
], ControlEvidence);
//# sourceMappingURL=control-evidence.entity.js.map