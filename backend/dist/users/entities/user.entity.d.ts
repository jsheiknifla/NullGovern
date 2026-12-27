import { TenantAwareEntity } from '../../common/entities';
export declare class User extends TenantAwareEntity {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    phone: string;
    avatarUrl: string;
    jobTitle: string;
    department: string;
    emailVerified: boolean;
    emailVerificationToken: string;
    lastLoginAt: Date;
    isActive: boolean;
}
