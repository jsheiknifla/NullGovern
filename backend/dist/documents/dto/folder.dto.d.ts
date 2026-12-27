import { ConfidentialityLevel } from '../entities/document.entity';
export declare class CreateFolderDto {
    name: string;
    description?: string;
    parentId?: string;
    confidentialityLevel?: ConfidentialityLevel;
    allowedRoles?: string[];
}
export declare class UpdateFolderDto {
    name?: string;
    description?: string;
    confidentialityLevel?: ConfidentialityLevel;
    allowedRoles?: string[];
}
