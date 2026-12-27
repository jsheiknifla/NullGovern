import { PaginationDto } from '../../common/dto/pagination.dto';
export declare class CreateRequirementDto {
    frameworkId: string;
    code: string;
    title: string;
    description?: string;
    category?: string;
    complianceStatus?: string;
    status?: string;
}
export declare class UpdateRequirementDto {
    code?: string;
    title?: string;
    description?: string;
    category?: string;
    complianceStatus?: string;
    status?: string;
}
export declare class RequirementQueryDto extends PaginationDto {
    frameworkId?: string;
    complianceStatus?: string;
}
