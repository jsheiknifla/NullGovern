import { IsString, IsOptional, MaxLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class CreateFrameworkDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  frameworkVersion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  status?: string;
}

export class UpdateFrameworkDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  frameworkVersion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  status?: string;
}

export class FrameworkQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  status?: string;
}
