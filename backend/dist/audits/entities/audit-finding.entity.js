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
exports.AuditFinding = exports.FindingStatus = exports.FindingSeverity = void 0;
const typeorm_1 = require("typeorm");
const audit_entity_1 = require("./audit.entity");
var FindingSeverity;
(function (FindingSeverity) {
    FindingSeverity["LOW"] = "Low";
    FindingSeverity["MEDIUM"] = "Medium";
    FindingSeverity["HIGH"] = "High";
    FindingSeverity["CRITICAL"] = "Critical";
})(FindingSeverity || (exports.FindingSeverity = FindingSeverity = {}));
var FindingStatus;
(function (FindingStatus) {
    FindingStatus["OPEN"] = "Open";
    FindingStatus["IN_PROGRESS"] = "In Progress";
    FindingStatus["RESOLVED"] = "Resolved";
    FindingStatus["CLOSED"] = "Closed";
})(FindingStatus || (exports.FindingStatus = FindingStatus = {}));
let AuditFinding = class AuditFinding {
    id;
    auditId;
    tenantId;
    title;
    description;
    severity;
    status;
    assignedTo;
    dueDate;
    resolution;
    evidenceDocumentIds;
    createdBy;
    updatedBy;
    createdAt;
    updatedAt;
    deletedAt;
    deletedBy;
    version;
    audit;
};
exports.AuditFinding = AuditFinding;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AuditFinding.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], AuditFinding.prototype, "auditId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], AuditFinding.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], AuditFinding.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AuditFinding.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: FindingSeverity, default: FindingSeverity.MEDIUM }),
    __metadata("design:type", String)
], AuditFinding.prototype, "severity", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: FindingStatus, default: FindingStatus.OPEN }),
    __metadata("design:type", String)
], AuditFinding.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AuditFinding.prototype, "assignedTo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], AuditFinding.prototype, "dueDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AuditFinding.prototype, "resolution", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true, default: '[]' }),
    __metadata("design:type", Array)
], AuditFinding.prototype, "evidenceDocumentIds", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AuditFinding.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AuditFinding.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], AuditFinding.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], AuditFinding.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], AuditFinding.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AuditFinding.prototype, "deletedBy", void 0);
__decorate([
    (0, typeorm_1.VersionColumn)(),
    __metadata("design:type", Number)
], AuditFinding.prototype, "version", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => audit_entity_1.Audit, (audit) => audit.findings, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'auditId' }),
    __metadata("design:type", audit_entity_1.Audit)
], AuditFinding.prototype, "audit", void 0);
exports.AuditFinding = AuditFinding = __decorate([
    (0, typeorm_1.Entity)('audit_findings'),
    (0, typeorm_1.Index)(['tenantId', 'auditId']),
    (0, typeorm_1.Index)(['tenantId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'severity'])
], AuditFinding);
//# sourceMappingURL=audit-finding.entity.js.map