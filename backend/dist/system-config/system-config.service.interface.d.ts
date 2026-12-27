export interface FeatureFlagDto {
    key: string;
    enabled: boolean;
    tenantId: string;
}
export interface SystemConfigService {
    getFeatureFlag(key: string, tenantId: string): Promise<FeatureFlagDto | null>;
    setFeatureFlag(flag: FeatureFlagDto): Promise<void>;
}
