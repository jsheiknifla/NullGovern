import { SystemConfigService, FeatureFlagDto } from './system-config.service.interface';
export declare class SystemConfigServiceImpl implements SystemConfigService {
    getFeatureFlag(key: string, tenantId: string): Promise<FeatureFlagDto | null>;
    setFeatureFlag(flag: FeatureFlagDto): Promise<void>;
}
