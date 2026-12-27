import { PaginationDto } from '../../common/dto/pagination.dto';
export declare class CreateFrameworkDto {
    name: string;
    description?: string;
    frameworkVersion?: string;
    status?: string;
}
export declare class UpdateFrameworkDto {
    name?: string;
    description?: string;
    frameworkVersion?: string;
    status?: string;
}
export declare class FrameworkQueryDto extends PaginationDto {
    status?: string;
}
