import { IsString, IsOptional, IsUUID, MaxLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class CreateRequirementDto {
  @IsUUID()
  frameworkId: string;

  @IsString()
  @MaxLength(100)
  code: string;

  @IsString()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  complianceStatus?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  status?: string;
}

export class UpdateRequirementDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  complianceStatus?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  status?: string;
}

export class RequirementQueryDto extends PaginationDto {
  @IsOptional()
  @IsUUID()
  frameworkId?: string;

  @IsOptional()
  @IsString()
  complianceStatus?: string;
}
