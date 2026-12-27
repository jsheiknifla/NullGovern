"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiResponseDto = void 0;
class ApiResponseDto {
    success;
    message;
    data;
    errors;
    timestamp;
    constructor(partial) {
        Object.assign(this, partial);
        this.timestamp = new Date().toISOString();
    }
    static success(data, message = 'Success') {
        return new ApiResponseDto({ success: true, message, data });
    }
    static error(message, errors) {
        return new ApiResponseDto({ success: false, message, errors });
    }
}
exports.ApiResponseDto = ApiResponseDto;
//# sourceMappingURL=api-response.dto.js.map