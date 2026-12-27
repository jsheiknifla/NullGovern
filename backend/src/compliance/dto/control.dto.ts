import { IsString, IsOptional, IsUUID, MaxLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class CreateControlDto {
  @IsString()
  @MaxLength(100)
  controlCode: string;

  @IsString()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  controlType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  implementationStatus?: string;

  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  status?: string;
}

export class UpdateControlDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  controlCode?: string;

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
  controlType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  implementationStatus?: string;

  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  status?: string;
}

export class ControlQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  implementationStatus?: string;

  @IsOptional()
  @IsString()
  controlType?: string;
}
