"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComplianceModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const compliance_controller_1 = require("./controllers/compliance.controller");
const compliance_service_1 = require("./services/compliance.service");
const compliance_framework_entity_1 = require("./entities/compliance-framework.entity");
const compliance_requirement_entity_1 = require("./entities/compliance-requirement.entity");
const control_entity_1 = require("./entities/control.entity");
const control_requirement_entity_1 = require("./entities/control-requirement.entity");
const control_evidence_entity_1 = require("./entities/control-evidence.entity");
const control_assessment_entity_1 = require("./entities/control-assessment.entity");
let ComplianceModule = class ComplianceModule {
};
exports.ComplianceModule = ComplianceModule;
exports.ComplianceModule = ComplianceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                compliance_framework_entity_1.ComplianceFramework,
                compliance_requirement_entity_1.ComplianceRequirement,
                control_entity_1.Control,
                control_requirement_entity_1.ControlRequirement,
                control_evidence_entity_1.ControlEvidence,
                control_assessment_entity_1.ControlAssessment,
            ]),
        ],
        controllers: [compliance_controller_1.ComplianceController],
        providers: [compliance_service_1.ComplianceService],
        exports: [compliance_service_1.ComplianceService],
    })
], ComplianceModule);
//# sourceMappingURL=compliance.module.js.map