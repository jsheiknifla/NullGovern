import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, In, DataSource } from 'typeorm';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { UserPermissionOverride } from './entities/user-permission-override.entity';

const DEFAULT_PERMISSIONS = [
  { name: 'users:view', module: 'users', action: 'view', description: 'View users' },
  { name: 'users:create', module: 'users', action: 'create', description: 'Create users' },
  { name: 'users:edit', module: 'users', action: 'edit', description: 'Edit users' },
  { name: 'users:delete', module: 'users', action: 'delete', description: 'Delete users' },
  { name: 'organizations:view', module: 'organizations', action: 'view', description: 'View organization' },
  { name: 'organizations:edit', module: 'organizations', action: 'edit', description: 'Edit organization' },
  { name: 'roles:view', module: 'roles', action: 'view', description: 'View roles' },
  { name: 'roles:create', module: 'roles', action: 'create', description: 'Create roles' },
  { name: 'roles:edit', module: 'roles', action: 'edit', description: 'Edit roles' },
  { name: 'roles:delete', module: 'roles', action: 'delete', description: 'Delete roles' },
  { name: 'permissions:manage', module: 'permissions', action: 'manage_permissions', description: 'Manage permissions' },
  { name: 'audit:view', module: 'audit', action: 'view', description: 'View audit logs' },
  { name: 'audit:export', module: 'audit', action: 'export', description: 'Export audit logs' },
  { name: 'settings:view', module: 'settings', action: 'view', description: 'View settings' },
  { name: 'settings:edit', module: 'settings', action: 'edit', description: 'Edit settings' },
  // Audit Management
  { name: 'Audit.View', module: 'audits', action: 'view', description: 'View Audits' },
  { name: 'Audit.Create', module: 'audits', action: 'create', description: 'Create Audits' },
  { name: 'Audit.Update', module: 'audits', action: 'update', description: 'Update Audits' },
  { name: 'Audit.Delete', module: 'audits', action: 'delete', description: 'Delete Audits' },
  { name: 'Audit.Assign', module: 'audits', action: 'assign', description: 'Assign Audits' },
  { name: 'Audit.Close', module: 'audits', action: 'close', description: 'Close Audits' },
  { name: 'Audit.Export', module: 'audits', action: 'export', description: 'Export Audits' },
  // Documents module
  { name: 'documents:view', module: 'documents', action: 'view', description: 'View documents' },
  { name: 'documents:create', module: 'documents', action: 'create', description: 'Create documents' },
  { name: 'documents:edit', module: 'documents', action: 'edit', description: 'Edit documents' },
  { name: 'documents:delete', module: 'documents', action: 'delete', description: 'Delete documents' },
  { name: 'documents:approve', module: 'documents', action: 'approve', description: 'Approve documents' },
  { name: 'documents:download', module: 'documents', action: 'download', description: 'Download documents' },
  { name: 'documents:upload', module: 'documents', action: 'upload', description: 'Upload documents' },
  { name: 'documents:share', module: 'documents', action: 'share', description: 'Share documents' },
  { name: 'documents:export', module: 'documents', action: 'export', description: 'Export documents' },
  // Team Members module
  { name: 'team-members:view', module: 'team-members', action: 'view', description: 'View team members' },
  { name: 'team-members:create', module: 'team-members', action: 'create', description: 'Add team members' },
  { name: 'team-members:edit', module: 'team-members', action: 'edit', description: 'Edit team members' },
  { name: 'team-members:delete', module: 'team-members', action: 'delete', description: 'Remove team members (Founders & Admins only)' },
  { name: 'team-members:hard-delete', module: 'team-members', action: 'hard-delete', description: 'Hard delete team members (Founder only)' },
  // Risk Management
  { name: 'Risk.View', module: 'risks', action: 'view', description: 'View Risks' },
  { name: 'Risk.Create', module: 'risks', action: 'create', description: 'Create Risks' },
  { name: 'Risk.Update', module: 'risks', action: 'update', description: 'Update Risks' },
  { name: 'Risk.Delete', module: 'risks', action: 'delete', description: 'Delete Risks' },
  // Compliance Management
  { name: 'Compliance.Framework.View', module: 'compliance', action: 'view_framework', description: 'View compliance frameworks' },
  { name: 'Compliance.Framework.Create', module: 'compliance', action: 'create_framework', description: 'Create compliance frameworks' },
  { name: 'Compliance.Framework.Update', module: 'compliance', action: 'update_framework', description: 'Update compliance frameworks' },
  { name: 'Compliance.Framework.Delete', module: 'compliance', action: 'delete_framework', description: 'Delete compliance frameworks' },
  { name: 'Compliance.Requirement.View', module: 'compliance', action: 'view_requirement', description: 'View compliance requirements' },
  { name: 'Compliance.Requirement.Create', module: 'compliance', action: 'create_requirement', description: 'Create compliance requirements' },
  { name: 'Compliance.Requirement.Update', module: 'compliance', action: 'update_requirement', description: 'Update compliance requirements' },
  { name: 'Compliance.Requirement.Delete', module: 'compliance', action: 'delete_requirement', description: 'Delete compliance requirements' },
  { name: 'Compliance.Control.View', module: 'compliance', action: 'view_control', description: 'View compliance controls' },
  { name: 'Compliance.Control.Create', module: 'compliance', action: 'create_control', description: 'Create compliance controls' },
  { name: 'Compliance.Control.Update', module: 'compliance', action: 'update_control', description: 'Update compliance controls' },
  { name: 'Compliance.Control.Delete', module: 'compliance', action: 'delete_control', description: 'Delete compliance controls' },
];

@Injectable()
export class RbacService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permRepo: Repository<Permission>,
    @InjectRepository(UserPermissionOverride)
    private readonly overrideRepo: Repository<UserPermissionOverride>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async createRole(tenantId: string, name: string, description: string): Promise<Role> {
    const role = this.roleRepo.create({ tenantId, name, description });
    return this.roleRepo.save(role);
  }

  async findAllRoles(tenantId: string): Promise<Role[]> {
    return this.roleRepo.find({ where: { tenantId }, relations: ['permissions'] });
  }

  async findRoleById(id: string, tenantId: string): Promise<Role> {
    const role = await this.roleRepo.findOne({ where: { id, tenantId }, relations: ['permissions'] });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async updateRole(id: string, tenantId: string, name: string, description: string): Promise<Role> {
    const role = await this.findRoleById(id, tenantId);
    Object.assign(role, { name, description });
    return this.roleRepo.save(role);
  }

  async deleteRole(id: string, tenantId: string): Promise<void> {
    const role = await this.findRoleById(id, tenantId);
    if (role.isSystemRole) throw new Error('Cannot delete system role');
    await this.roleRepo.softRemove(role);
  }

  async assignPermissionsToRole(roleId: string, permissionIds: string[], tenantId: string): Promise<Role> {
    const role = await this.findRoleById(roleId, tenantId);
    const permissions = await this.permRepo.find({ where: { id: In(permissionIds) } });
    role.permissions = permissions;
    return this.roleRepo.save(role);
  }

  async findAllPermissions(tenantId: string): Promise<Permission[]> {
    return this.permRepo.find({ where: { tenantId } });
  }

  /**
   * Seeds (upserts) all DEFAULT_PERMISSIONS for a tenant and assigns them all
   * to the given adminRoleId.  Safe to call multiple times — uses INSERT … ON CONFLICT DO NOTHING
   * so it never creates duplicate permission rows.
   */
  async seedDefaultPermissions(tenantId: string, adminRoleId: string): Promise<void> {
    const perms = await this._upsertDefaultPermissions(tenantId);
    await this.assignPermissionsToRole(adminRoleId, perms.map((p) => p.id), tenantId);
  }

  /**
   * Called on application bootstrap.
   * For every existing tenant, ensures all DEFAULT_PERMISSIONS exist in the DB
   * and merges any missing ones into every Admin/system role — without touching
   * permissions that have already been explicitly granted or revoked.
   */
  async backfillPermissionsForAllTenants(): Promise<void> {
    // Collect all distinct tenantIds from the roles table
    const rows: Array<{ tenantId: string }> = await this.dataSource
      .createQueryBuilder()
      .select('DISTINCT r."tenantId"', 'tenantId')
      .from('roles', 'r')
      .where('r."deletedAt" IS NULL')
      .getRawMany();

    for (const { tenantId } of rows) {
      const perms = await this._upsertDefaultPermissions(tenantId);
      const permIds = perms.map((p) => p.id);

      // Find all roles for this tenant
      const roles = await this.roleRepo.find({
        where: { tenantId },
        relations: ['permissions'],
      });

      for (const role of roles) {
        const existingIds = new Set(role.permissions.map((p) => p.id));
        const newIds = permIds.filter((id) => !existingIds.has(id));
        if (newIds.length === 0) continue;

        // Only add missing permissions to Admin/system roles; leave custom roles untouched
        if (role.isSystemRole || role.name === 'Admin') {
          role.permissions = [
            ...role.permissions,
            ...perms.filter((p) => newIds.includes(p.id)),
          ];
          await this.roleRepo.save(role);
        }
      }
    }
  }

  /**
   * Upserts all DEFAULT_PERMISSIONS for the given tenant and returns the full
   * list of permission entities (including pre-existing ones).
   */
  private async _upsertDefaultPermissions(tenantId: string): Promise<Permission[]> {
    // Build entities without IDs so TypeORM generates them for new rows
    const candidates = DEFAULT_PERMISSIONS.map((p) =>
      this.permRepo.create({ ...p, tenantId }),
    );

    // Insert rows that don't yet exist (keyed on name + tenantId)
    await this.dataSource
      .createQueryBuilder()
      .insert()
      .into(Permission)
      .values(candidates)
      .orIgnore() // INSERT … ON CONFLICT DO NOTHING
      .execute();

    // Return the now-guaranteed rows so callers can use their IDs
    return this.permRepo.find({
      where: { tenantId, name: In(DEFAULT_PERMISSIONS.map((p) => p.name)) },
    });
  }

  async setUserOverride(
    tenantId: string,
    userId: string,
    permissionId: string,
    allowed: boolean,
  ): Promise<UserPermissionOverride> {
    let override = await this.overrideRepo.findOne({ where: { tenantId, userId, permissionId } });
    if (override) {
      override.allowed = allowed;
    } else {
      override = this.overrideRepo.create({ tenantId, userId, permissionId, allowed });
    }
    return this.overrideRepo.save(override);
  }

  async getUserOverrides(tenantId: string, userId: string): Promise<UserPermissionOverride[]> {
    return this.overrideRepo.find({ where: { tenantId, userId } });
  }

  async resolvePermissions(roleIds: string[], userId: string, tenantId: string): Promise<string[]> {
    const roles = await this.roleRepo.find({
      where: { id: In(roleIds), tenantId },
      relations: ['permissions'],
    });

    const set = new Set<string>();
    for (const role of roles) {
      for (const perm of role.permissions) set.add(perm.name);
    }

    const overrides = await this.getUserOverrides(tenantId, userId);
    const allPerms = await this.permRepo.find({ where: { tenantId } });
    const permMap = new Map(allPerms.map((p) => [p.id, p.name]));

    for (const override of overrides) {
      const name = permMap.get(override.permissionId);
      if (!name) continue;
      override.allowed ? set.add(name) : set.delete(name);
    }

    return Array.from(set);
  }
}
