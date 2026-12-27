import { EmploymentStatus, EmploymentType, AvailabilityStatus } from '../entities/team-member.entity';
export declare class CreateTeamMemberDto {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    department: string;
    position: string;
    orgRole?: string;
    joiningDate?: string;
    employmentStatus?: EmploymentStatus;
    profilePhotoUrl?: string;
    notes?: string;
    isActive?: boolean;
    employmentType?: EmploymentType;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    skills?: string[];
    availabilityStatus?: AvailabilityStatus;
}
export declare class UpdateTeamMemberDto {
    firstName?: string;
    lastName?: string;
    availabilityStatus?: AvailabilityStatus;
    email?: string;
    phone?: string;
    department?: string;
    position?: string;
    orgRole?: string;
    joiningDate?: string;
    employmentStatus?: EmploymentStatus;
    profilePhotoUrl?: string;
    notes?: string;
    isActive?: boolean;
}
export declare class TeamMemberQueryDto {
    q?: string;
    department?: string;
    employmentStatus?: EmploymentStatus;
    isActive?: boolean;
    page?: string;
    limit?: string;
}
