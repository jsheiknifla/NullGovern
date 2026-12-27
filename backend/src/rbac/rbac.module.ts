import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RbacService } from './rbac.service';
import { RbacController } from './rbac.controller';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { UserPermissionOverride } from './entities/user-permission-override.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Role, Permission, UserPermissionOverride])],
  controllers: [RbacController],
  providers: [RbacService],
  exports: [RbacService],
})
export class RbacModule implements OnApplicationBootstrap {
  constructor(private readonly rbacService: RbacService) {}

  /**
   * Runs once after all modules have initialised.
   * Upserts any DEFAULT_PERMISSIONS that were added after an organisation was
   * first registered, and merges them into every Admin / system role so that
   * existing tenants automatically receive new permissions (e.g. Audit.View)
   * on the next server restart — without any data loss to existing assignments.
   */
  async onApplicationBootstrap(): Promise<void> {
    try {
      await this.rbacService.backfillPermissionsForAllTenants();
    } catch (err) {
      // Log but do not crash startup — the server can still serve other modules
      console.error('[RbacModule] Permission backfill failed:', err);
    }
  }
}

