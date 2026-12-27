export interface JwtPayload {
    sub: string;
    email: string;
    tenantId: string;
    roles: string[];
    permissions: string[];
    iat?: number;
    exp?: number;
}
export interface AuthenticatedUser {
    userId: string;
    email: string;
    tenantId: string;
    roles: string[];
    permissions: string[];
}
