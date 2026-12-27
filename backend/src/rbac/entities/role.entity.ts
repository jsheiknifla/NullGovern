import { Entity, Column, ManyToMany, JoinTable } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities';
import { Permission } from './permission.entity';

@Entity('roles')
export class Role extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string;

  @Column({ type: 'boolean', default: false })
  isSystemRole: boolean; // e.g. SuperAdmin, OrgAdmin — cannot be deleted

  @ManyToMany(() => Permission, { cascade: true, eager: true })
  @JoinTable({
    name: 'role_permissions',
    joinColumn: { name: 'roleId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'permissionId', referencedColumnName: 'id' },
  })
  permissions: Permission[];
}
