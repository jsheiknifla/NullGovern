import { PaginationDto } from '../../common/dto/pagination.dto';
export declare class CreateControlDto {
    controlCode: string;
    title: string;
    description?: string;
    controlType?: string;
    implementationStatus?: string;
    ownerId?: string;
    status?: string;
}
export declare class UpdateControlDto {
    controlCode?: string;
    title?: string;
    description?: string;
    controlType?: string;
    implementationStatus?: string;
    ownerId?: string;
    status?: string;
}
export declare class ControlQueryDto extends PaginationDto {
    implementationStatus?: string;
    controlType?: string;
}
