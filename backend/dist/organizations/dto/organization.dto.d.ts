export declare class CreateOrganizationDto {
    name: string;
    domain?: string;
    description?: string;
    industry?: string;
    size?: string;
    website?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    phone?: string;
    contactEmail?: string;
}
export declare class UpdateOrganizationDto extends CreateOrganizationDto {
    logoUrl?: string;
}
