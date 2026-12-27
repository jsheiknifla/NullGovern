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
exports.Document = exports.ConfidentialityLevel = exports.DocumentStatus = exports.DocumentType = void 0;
const typeorm_1 = require("typeorm");
const entities_1 = require("../../common/entities");
const document_folder_entity_1 = require("./document-folder.entity");
const document_version_entity_1 = require("./document-version.entity");
var DocumentType;
(function (DocumentType) {
    DocumentType["POLICY"] = "policy";
    DocumentType["SOP"] = "sop";
    DocumentType["STANDARD"] = "standard";
    DocumentType["GUIDELINE"] = "guideline";
    DocumentType["FORM"] = "form";
    DocumentType["TEMPLATE"] = "template";
    DocumentType["AGREEMENT"] = "agreement";
    DocumentType["CONTRACT"] = "contract";
    DocumentType["EVIDENCE"] = "evidence";
    DocumentType["REPORT"] = "report";
    DocumentType["MANUAL"] = "manual";
    DocumentType["CUSTOM"] = "custom";
})(DocumentType || (exports.DocumentType = DocumentType = {}));
var DocumentStatus;
(function (DocumentStatus) {
    DocumentStatus["DRAFT"] = "draft";
    DocumentStatus["UNDER_REVIEW"] = "under_review";
    DocumentStatus["PENDING_APPROVAL"] = "pending_approval";
    DocumentStatus["APPROVED"] = "approved";
    DocumentStatus["PUBLISHED"] = "published";
    DocumentStatus["ARCHIVED"] = "archived";
    DocumentStatus["REJECTED"] = "rejected";
})(DocumentStatus || (exports.DocumentStatus = DocumentStatus = {}));
var ConfidentialityLevel;
(function (ConfidentialityLevel) {
    ConfidentialityLevel["PUBLIC"] = "public";
    ConfidentialityLevel["INTERNAL"] = "internal";
    ConfidentialityLevel["CONFIDENTIAL"] = "confidential";
    ConfidentialityLevel["RESTRICTED"] = "restricted";
})(ConfidentialityLevel || (exports.ConfidentialityLevel = ConfidentialityLevel = {}));
let Document = class Document extends entities_1.TenantAwareEntity {
    documentNumber;
    title;
    description;
    documentType;
    category;
    department;
    ownerId;
    approverId;
    reviewerId;
    documentStatus;
    confidentialityLevel;
    effectiveDate;
    expiryDate;
    reviewDate;
    tags;
    folderId;
    folder;
    versions;
    fileUrl;
    fileName;
    mimeType;
    fileSize;
    currentVersionNumber;
    meta;
};
exports.Document = Document;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, unique: false }),
    __metadata("design:type", String)
], Document.prototype, "documentNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], Document.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: DocumentType, default: DocumentType.POLICY }),
    __metadata("design:type", String)
], Document.prototype, "documentType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "department", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "ownerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "approverId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "reviewerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: DocumentStatus, default: DocumentStatus.DRAFT }),
    __metadata("design:type", String)
], Document.prototype, "documentStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ConfidentialityLevel, default: ConfidentialityLevel.INTERNAL }),
    __metadata("design:type", String)
], Document.prototype, "confidentialityLevel", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Document.prototype, "effectiveDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Document.prototype, "expiryDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Document.prototype, "reviewDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'simple-array', nullable: true }),
    __metadata("design:type", Array)
], Document.prototype, "tags", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "folderId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => document_folder_entity_1.DocumentFolder, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'folderId' }),
    __metadata("design:type", document_folder_entity_1.DocumentFolder)
], Document.prototype, "folder", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => document_version_entity_1.DocumentVersion, (v) => v.document),
    __metadata("design:type", Array)
], Document.prototype, "versions", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "fileUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "fileName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Document.prototype, "mimeType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint', nullable: true }),
    __metadata("design:type", Number)
], Document.prototype, "fileSize", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 1 }),
    __metadata("design:type", Number)
], Document.prototype, "currentVersionNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Document.prototype, "meta", void 0);
exports.Document = Document = __decorate([
    (0, typeorm_1.Entity)('documents')
], Document);
//# sourceMappingURL=document.entity.js.map