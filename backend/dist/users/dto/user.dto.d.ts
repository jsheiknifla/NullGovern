export declare class CreateUserDto {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    jobTitle?: string;
    department?: string;
}
export declare class UpdateUserDto {
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatarUrl?: string;
    jobTitle?: string;
    department?: string;
}
export declare class ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
}
