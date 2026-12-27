export declare class CreateInternDto {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    department?: string;
    startDate: string;
    endDate: string;
}
export declare class CreateAuditDto {
    title: string;
    description?: string;
    leadAuditor: string;
    startDate: string;
    endDate: string;
}
export declare class CreateTaskDto {
    title: string;
    description?: string;
    priority: string;
    dueDate: string;
    assignedTo?: string;
}
export declare class InviteMemberDto {
    firstName: string;
    lastName: string;
    email: string;
    jobTitle?: string;
    department?: string;
}
