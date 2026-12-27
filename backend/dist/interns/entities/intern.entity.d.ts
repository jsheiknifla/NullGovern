import { TenantAwareEntity } from '../../common/entities/base.entity';
export declare enum InternshipStatus {
    ACTIVE = "active",
    COMPLETED = "completed",
    ON_HOLD = "on_hold",
    TERMINATED = "terminated"
}
export declare enum CertificateStatus {
    PENDING = "pending",
    GENERATED = "generated",
    ISSUED = "issued"
}
export declare class Intern extends TenantAwareEntity {
    internName: string;
    employeeId: string;
    email: string;
    phone: string;
    college: string;
    department: string;
    mentor: string;
    internshipRole: string;
    startDate: string;
    endDate: string;
    duration: string;
    attendancePercentage: number;
    progressPercentage: number;
    certificateStatus: CertificateStatus;
    internshipStatus: InternshipStatus;
    remarks: string;
}
