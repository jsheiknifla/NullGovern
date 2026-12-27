import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const mkdir = promisify(fs.mkdir);
const rename = promisify(fs.rename);
const unlink = promisify(fs.unlink);
const stat = promisify(fs.stat);

export interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  path: string;
}

@Injectable()
export class FileStorageService {
  private readonly basePath: string;

  constructor() {
    // Base directory for stored files – configurable via env var, defaults to ./file-storage
    this.basePath = process.env.FILE_STORAGE_PATH || path.resolve(__dirname, '../../file-storage');
    // Ensure base directory exists
    if (!fs.existsSync(this.basePath)) {
      fs.mkdirSync(this.basePath, { recursive: true });
    }
  }

  /**
   * Store an uploaded file for a specific tenant.
   * Returns a URL that can be used by the client to download the file.
   */
  async storeFile(file: UploadedFile, tenantId: string): Promise<string> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }
    // Basic mime‑type whitelist – adjust as needed
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/png', 'image/jpeg', 'text/plain'];
    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException('Unsupported file type');
    }
    // Size limit (10 MiB)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      throw new BadRequestException('File too large');
    }
    const tenantDir = path.join(this.basePath, tenantId);
    await mkdir(tenantDir, { recursive: true });
    const timestamp = Date.now();
    const safeName = `${timestamp}-${path.basename(file.originalname)}`;
    const dest = path.join(tenantDir, safeName);
    // Move file from temporary Multer location to permanent storage
    await rename(file.path, dest);
    // Return a URL path that the API can expose – we prefix with /files
    return `/files/${tenantId}/${encodeURIComponent(safeName)}`;
  }

  /** Resolve the absolute file system path from a stored URL */
  resolvePath(fileUrl: string): string {
    // Expected format: /files/:tenantId/:filename
    const parts = fileUrl.split('/');
    if (parts.length < 4) {
      throw new BadRequestException('Invalid file URL');
    }
    const tenantId = parts[2];
    const filename = decodeURIComponent(parts[3]);
    // Prevent path traversal – filename is taken from the stored name which is safe
    const filePath = path.join(this.basePath, tenantId, filename);
    if (!filePath.startsWith(path.join(this.basePath, tenantId))) {
      throw new BadRequestException('Invalid file path');
    }
    return filePath;
  }

  /** Stream a stored file – caller should handle NotFoundException */
  async getFileStream(fileUrl: string): Promise<fs.ReadStream> {
    const filePath = this.resolvePath(fileUrl);
    try {
      await stat(filePath);
    } catch {
      throw new NotFoundException('File not found');
    }
    return fs.createReadStream(filePath);
  }

  /** Delete a stored file */
  async deleteFile(fileUrl: string): Promise<void> {
    const filePath = this.resolvePath(fileUrl);
    try {
      await unlink(filePath);
    } catch {
      // If the file does not exist we ignore – idempotent delete
    }
  }
}
