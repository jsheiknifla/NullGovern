import { Entity, Column } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities';

/**
 * UserPermissionOverride
 * Allows granting or denying a specific permission to an individual user,
 * overriding whatever their role says.
 */
@Entity('user_permission_overrides')
export class UserPermissionOverride extends TenantAwareEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid' })
  permissionId: string;

  @Column({ type: 'boolean' })
  allowed: boolean; // true = explicitly grant, false = explicitly deny
}
