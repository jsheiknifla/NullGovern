import * as fs from 'fs';
export interface UploadedFile {
    originalname: string;
    mimetype: string;
    size: number;
    path: string;
}
export declare class FileStorageService {
    private readonly basePath;
    constructor();
    storeFile(file: UploadedFile, tenantId: string): Promise<string>;
    resolvePath(fileUrl: string): string;
    getFileStream(fileUrl: string): Promise<fs.ReadStream>;
    deleteFile(fileUrl: string): Promise<void>;
}
