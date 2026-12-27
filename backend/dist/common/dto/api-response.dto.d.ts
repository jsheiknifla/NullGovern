export declare class ApiResponseDto<T = any> {
    success: boolean;
    message: string;
    data?: T;
    errors?: any[];
    timestamp: string;
    constructor(partial: Partial<ApiResponseDto<T>>);
    static success<T>(data: T, message?: string): ApiResponseDto<T>;
    static error(message: string, errors?: any[]): ApiResponseDto;
}
