import { RbacService } from './rbac.service';
import type { AuthenticatedUser } from '../common/interfaces';
declare class CreateRoleDto {
    name: string;
    description?: string;
}
declare class AssignPermissionsDto {
    permissionIds: string[];
}
declare class UserOverrideDto {
    userId: string;
    permissionId: string;
    allowed: boolean;
}
export declare class RbacController {
    private readonly rbacService;
    constructor(rbacService: RbacService);
    getRoles(user: AuthenticatedUser): Promise<import("./entities/role.entity").Role[]>;
    createRole(user: AuthenticatedUser, dto: CreateRoleDto): Promise<import("./entities/role.entity").Role>;
    updateRole(id: string, user: AuthenticatedUser, dto: CreateRoleDto): Promise<import("./entities/role.entity").Role>;
    deleteRole(id: string, user: AuthenticatedUser): Promise<void>;
    assignPermissions(id: string, user: AuthenticatedUser, dto: AssignPermissionsDto): Promise<import("./entities/role.entity").Role>;
    getPermissions(user: AuthenticatedUser): Promise<import("./entities/permission.entity").Permission[]>;
    setOverride(user: AuthenticatedUser, dto: UserOverrideDto): Promise<import("./entities/user-permission-override.entity").UserPermissionOverride>;
}
export {};
