"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const intern_entity_1 = require("./entities/intern.entity");
const interns_controller_1 = require("./controllers/interns.controller");
const interns_service_1 = require("./services/interns.service");
const interns_init_service_1 = require("./services/interns.init.service");
const activity_log_module_1 = require("../activity-log/activity-log.module");
let InternsModule = class InternsModule {
};
exports.InternsModule = InternsModule;
exports.InternsModule = InternsModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([intern_entity_1.Intern]), activity_log_module_1.ActivityLogModule],
        controllers: [interns_controller_1.InternsController],
        providers: [interns_service_1.InternsService, interns_init_service_1.InternsInitService],
        exports: [interns_service_1.InternsService],
    })
], InternsModule);
//# sourceMappingURL=interns.module.js.map