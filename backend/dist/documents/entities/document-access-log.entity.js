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
exports.DocumentAccessLog = exports.DocumentAccessType = void 0;
const typeorm_1 = require("typeorm");
var DocumentAccessType;
(function (DocumentAccessType) {
    DocumentAccessType["VIEW"] = "view";
    DocumentAccessType["DOWNLOAD"] = "download";
    DocumentAccessType["SHARE"] = "share";
})(DocumentAccessType || (exports.DocumentAccessType = DocumentAccessType = {}));
let DocumentAccessLog = class DocumentAccessLog {
    id;
    tenantId;
    documentId;
    userId;
    accessType;
    accessedAt;
};
exports.DocumentAccessLog = DocumentAccessLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], DocumentAccessLog.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], DocumentAccessLog.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], DocumentAccessLog.prototype, "documentId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], DocumentAccessLog.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: DocumentAccessType }),
    __metadata("design:type", String)
], DocumentAccessLog.prototype, "accessType", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], DocumentAccessLog.prototype, "accessedAt", void 0);
exports.DocumentAccessLog = DocumentAccessLog = __decorate([
    (0, typeorm_1.Entity)('document_access_logs')
], DocumentAccessLog);
//# sourceMappingURL=document-access-log.entity.js.map