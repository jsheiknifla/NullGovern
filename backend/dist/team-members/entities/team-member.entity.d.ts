import { TenantAwareEntity } from '../../common/entities/base.entity';
export declare enum EmploymentStatus {
    ACTIVE = "active",
    ON_LEAVE = "on_leave",
    SUSPENDED = "suspended",
    TERMINATED = "terminated"
}
export declare enum AvailabilityStatus {
    AVAILABLE = "Available",
    BUSY = "Busy",
    OUT_OF_OFFICE = "Out of Office"
}
export declare enum EmploymentType {
    FULL_TIME = "Full Time",
    PART_TIME = "Part Time",
    INTERN = "Intern",
    VOLUNTEER = "Volunteer",
    CONTRACT = "Contract"
}
export declare class TeamMember extends TenantAwareEntity {
    employeeId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    department: string;
    position: string;
    orgRole: string;
    joiningDate: Date;
    employmentStatus: EmploymentStatus;
    employmentType: EmploymentType;
    profilePhotoUrl: string;
    notes: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    skills: any;
    availabilityStatus: AvailabilityStatus;
    isActive: boolean;
}
