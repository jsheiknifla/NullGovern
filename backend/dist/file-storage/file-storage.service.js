"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileStorageService = void 0;
const common_1 = require("@nestjs/common");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const util_1 = require("util");
const mkdir = (0, util_1.promisify)(fs.mkdir);
const rename = (0, util_1.promisify)(fs.rename);
const unlink = (0, util_1.promisify)(fs.unlink);
const stat = (0, util_1.promisify)(fs.stat);
let FileStorageService = class FileStorageService {
    basePath;
    constructor() {
        this.basePath = process.env.FILE_STORAGE_PATH || path.resolve(__dirname, '../../file-storage');
        if (!fs.existsSync(this.basePath)) {
            fs.mkdirSync(this.basePath, { recursive: true });
        }
    }
    async storeFile(file, tenantId) {
        if (!file) {
            throw new common_1.BadRequestException('No file provided');
        }
        const allowed = ['application/pdf', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'image/png', 'image/jpeg', 'text/plain'];
        if (!allowed.includes(file.mimetype)) {
            throw new common_1.BadRequestException('Unsupported file type');
        }
        const MAX_SIZE = 10 * 1024 * 1024;
        if (file.size > MAX_SIZE) {
            throw new common_1.BadRequestException('File too large');
        }
        const tenantDir = path.join(this.basePath, tenantId);
        await mkdir(tenantDir, { recursive: true });
        const timestamp = Date.now();
        const safeName = `${timestamp}-${path.basename(file.originalname)}`;
        const dest = path.join(tenantDir, safeName);
        await rename(file.path, dest);
        return `/files/${tenantId}/${encodeURIComponent(safeName)}`;
    }
    resolvePath(fileUrl) {
        const parts = fileUrl.split('/');
        if (parts.length < 4) {
            throw new common_1.BadRequestException('Invalid file URL');
        }
        const tenantId = parts[2];
        const filename = decodeURIComponent(parts[3]);
        const filePath = path.join(this.basePath, tenantId, filename);
        if (!filePath.startsWith(path.join(this.basePath, tenantId))) {
            throw new common_1.BadRequestException('Invalid file path');
        }
        return filePath;
    }
    async getFileStream(fileUrl) {
        const filePath = this.resolvePath(fileUrl);
        try {
            await stat(filePath);
        }
        catch {
            throw new common_1.NotFoundException('File not found');
        }
        return fs.createReadStream(filePath);
    }
    async deleteFile(fileUrl) {
        const filePath = this.resolvePath(fileUrl);
        try {
            await unlink(filePath);
        }
        catch {
        }
    }
};
exports.FileStorageService = FileStorageService;
exports.FileStorageService = FileStorageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], FileStorageService);
//# sourceMappingURL=file-storage.service.js.map