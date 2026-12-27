/**
 * JWT Payload carried inside access / refresh tokens.
 */
export interface JwtPayload {
  sub: string;        // user id
  email: string;
  tenantId: string;   // current organization id
  roles: string[];    // role names
  permissions: string[];
  iat?: number;
  exp?: number;
}

/**
 * Shape attached to request.user after JWT validation.
 */
export interface AuthenticatedUser {
  userId: string;
  email: string;
  tenantId: string;
  roles: string[];
  permissions: string[];
}
