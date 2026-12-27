import { InternshipStatus, CertificateStatus } from '../entities/intern.entity';
export declare class CreateInternDto {
    internName: string;
    employeeId?: string;
    email: string;
    phone?: string;
    college?: string;
    department: string;
    mentor?: string;
    internshipRole?: string;
    startDate?: string;
    endDate?: string;
    duration?: string;
    attendancePercentage?: number;
    progressPercentage?: number;
    certificateStatus?: CertificateStatus;
    internshipStatus?: InternshipStatus;
    remarks?: string;
}
export declare class UpdateInternDto {
    internName?: string;
    employeeId?: string;
    email?: string;
    phone?: string;
    college?: string;
    department?: string;
    mentor?: string;
    internshipRole?: string;
    startDate?: string;
    endDate?: string;
    duration?: string;
    attendancePercentage?: number;
    progressPercentage?: number;
    certificateStatus?: CertificateStatus;
    internshipStatus?: InternshipStatus;
    remarks?: string;
}
