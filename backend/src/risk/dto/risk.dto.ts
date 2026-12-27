import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsNumber,
  Min,
  Max,
  IsNumberString,
} from 'class-validator';
import { RiskStatus } from '../entities/risk.entity';

export class CreateRiskDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsUUID()
  category_id?: string;

  @IsOptional()
  @IsUUID()
  owner_id?: string;

  @IsOptional()
  @IsEnum(RiskStatus)
  status?: RiskStatus;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  likelihood_score?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  impact_score?: number;

  @IsOptional()
  @IsNumber()
  inherent_score?: number;

  @IsOptional()
  @IsNumber()
  residual_score?: number;
}

export class UpdateRiskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsUUID()
  category_id?: string;

  @IsOptional()
  @IsUUID()
  owner_id?: string;

  @IsOptional()
  @IsEnum(RiskStatus)
  status?: RiskStatus;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  likelihood_score?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  impact_score?: number;

  @IsOptional()
  @IsNumber()
  inherent_score?: number;

  @IsOptional()
  @IsNumber()
  residual_score?: number;

  @IsOptional()
  @IsNumber()
  version?: number;
}

export class RiskQueryDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsEnum(RiskStatus)
  status?: RiskStatus;

  @IsOptional()
  @IsUUID()
  category_id?: string;

  @IsOptional()
  @IsNumberString()
  page?: string;

  @IsOptional()
  @IsNumberString()
  limit?: string;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC';
}
