import { IsEmail, IsString, IsOptional, IsEnum, IsNumber, IsDateString, Max, Min } from 'class-validator';
import { InternshipStatus, CertificateStatus } from '../entities/intern.entity';

export class CreateInternDto {
  @IsString()
  internName: string;

  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  college?: string;

  @IsString()
  department: string;

  @IsOptional()
  @IsString()
  mentor?: string;

  @IsOptional()
  @IsString()
  internshipRole?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  attendancePercentage?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  progressPercentage?: number;

  @IsOptional()
  @IsEnum(CertificateStatus)
  certificateStatus?: CertificateStatus;

  @IsOptional()
  @IsEnum(InternshipStatus)
  internshipStatus?: InternshipStatus;

  @IsOptional()
  @IsString()
  remarks?: string;
}

export class UpdateInternDto {
  @IsOptional()
  @IsString()
  internName?: string;

  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  college?: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsString()
  mentor?: string;

  @IsOptional()
  @IsString()
  internshipRole?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  attendancePercentage?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  progressPercentage?: number;

  @IsOptional()
  @IsEnum(CertificateStatus)
  certificateStatus?: CertificateStatus;

  @IsOptional()
  @IsEnum(InternshipStatus)
  internshipStatus?: InternshipStatus;

  @IsOptional()
  @IsString()
  remarks?: string;
}
