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
exports.Audit = exports.AuditPriority = exports.AuditStatus = exports.AuditType = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../common/entities/base.entity");
const audit_finding_entity_1 = require("./audit-finding.entity");
var AuditType;
(function (AuditType) {
    AuditType["INTERNAL"] = "Internal";
    AuditType["EXTERNAL"] = "External";
    AuditType["COMPLIANCE"] = "Compliance";
    AuditType["SECURITY"] = "Security";
    AuditType["ISO"] = "ISO";
    AuditType["VENDOR"] = "Vendor";
    AuditType["FINANCIAL"] = "Financial";
    AuditType["OPERATIONAL"] = "Operational";
})(AuditType || (exports.AuditType = AuditType = {}));
var AuditStatus;
(function (AuditStatus) {
    AuditStatus["DRAFT"] = "Draft";
    AuditStatus["PLANNED"] = "Planned";
    AuditStatus["SCHEDULED"] = "Scheduled";
    AuditStatus["IN_PROGRESS"] = "In Progress";
    AuditStatus["ON_HOLD"] = "On Hold";
    AuditStatus["REVIEW"] = "Review";
    AuditStatus["COMPLETED"] = "Completed";
    AuditStatus["CLOSED"] = "Closed";
    AuditStatus["CANCELLED"] = "Cancelled";
})(AuditStatus || (exports.AuditStatus = AuditStatus = {}));
var AuditPriority;
(function (AuditPriority) {
    AuditPriority["LOW"] = "Low";
    AuditPriority["MEDIUM"] = "Medium";
    AuditPriority["HIGH"] = "High";
    AuditPriority["CRITICAL"] = "Critical";
})(AuditPriority || (exports.AuditPriority = AuditPriority = {}));
let Audit = class Audit extends base_entity_1.TenantAwareEntity {
    auditNumber;
    title;
    description;
    auditType;
    departmentId;
    ownerId;
    leadAuditorId;
    priority;
    startDate;
    endDate;
    completionDate;
    scope;
    objectives;
    methodology;
    overallScore;
    remarks;
    findingsCount;
    deletedBy;
    findings;
};
exports.Audit = Audit;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 30, unique: true }),
    __metadata("design:type", String)
], Audit.prototype, "auditNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], Audit.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Audit.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: AuditType, default: AuditType.INTERNAL }),
    __metadata("design:type", String)
], Audit.prototype, "auditType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Audit.prototype, "departmentId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Audit.prototype, "ownerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Audit.prototype, "leadAuditorId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: AuditPriority, default: AuditPriority.MEDIUM }),
    __metadata("design:type", String)
], Audit.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Audit.prototype, "startDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Audit.prototype, "endDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Audit.prototype, "completionDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Audit.prototype, "scope", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Audit.prototype, "objectives", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Audit.prototype, "methodology", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], Audit.prototype, "overallScore", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Audit.prototype, "remarks", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Audit.prototype, "findingsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Audit.prototype, "deletedBy", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => audit_finding_entity_1.AuditFinding, (finding) => finding.audit, { cascade: true }),
    __metadata("design:type", Array)
], Audit.prototype, "findings", void 0);
exports.Audit = Audit = __decorate([
    (0, typeorm_1.Entity)('audits'),
    (0, typeorm_1.Index)(['tenantId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'auditType']),
    (0, typeorm_1.Index)(['tenantId', 'createdAt'])
], Audit);
//# sourceMappingURL=audit.entity.js.map