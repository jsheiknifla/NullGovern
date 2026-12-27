import { SettingsService } from './settings.service';
import type { AuthenticatedUser } from '../common/interfaces';
declare class SettingEntryDto {
    key: string;
    value: any;
    group?: string;
}
declare class BulkSettingsDto {
    settings: SettingEntryDto[];
}
export declare class SettingsController {
    private readonly settingsService;
    constructor(settingsService: SettingsService);
    getAll(user: AuthenticatedUser): Promise<import("./settings.entity").Setting[]>;
    getGroup(user: AuthenticatedUser, group: string): Promise<Record<string, any>>;
    setBulk(user: AuthenticatedUser, dto: BulkSettingsDto): Promise<void>;
}
export {};
