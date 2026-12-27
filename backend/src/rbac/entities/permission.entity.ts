import { Entity, Column } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities';

@Entity('permissions')
export class Permission extends TenantAwareEntity {
  /**
   * Permission key in the format "module:action"
   * e.g. "users:view", "users:create", "audit:export"
   *
   * Standard actions: view, create, edit, delete, approve,
   * export, import, upload_files, manage_permissions
   */
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  module: string; // which module this permission belongs to

  @Column({ type: 'varchar', length: 50, nullable: true })
  action: string; // view | create | edit | delete | approve | export | import | upload_files | manage_permissions
}
