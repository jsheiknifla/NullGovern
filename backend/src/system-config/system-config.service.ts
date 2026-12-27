import { Injectable } from '@nestjs/common';
import { SystemConfigService, FeatureFlagDto } from './system-config.service.interface';

@Injectable()
export class SystemConfigServiceImpl implements SystemConfigService {
  async getFeatureFlag(key: string, tenantId: string): Promise<FeatureFlagDto | null> {
    // Placeholder
    return null;
  }

  async setFeatureFlag(flag: FeatureFlagDto): Promise<void> {
    // Placeholder
  }
}
