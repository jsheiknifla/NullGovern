import { IsString, IsOptional, IsEmail } from 'class-validator';

export class CreateOrganizationDto {
  @IsString()
  name: string;

  @IsOptional() @IsString()
  domain?: string;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsString()
  industry?: string;

  @IsOptional() @IsString()
  size?: string;

  @IsOptional() @IsString()
  website?: string;

  @IsOptional() @IsString()
  address?: string;

  @IsOptional() @IsString()
  city?: string;

  @IsOptional() @IsString()
  state?: string;

  @IsOptional() @IsString()
  country?: string;

  @IsOptional() @IsString()
  zipCode?: string;

  @IsOptional() @IsString()
  phone?: string;

  @IsOptional() @IsEmail()
  contactEmail?: string;
}

export class UpdateOrganizationDto extends CreateOrganizationDto {
  @IsOptional() @IsString()
  logoUrl?: string;
}
