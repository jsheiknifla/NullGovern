import { Repository } from 'typeorm';
import { Setting } from './settings.entity';
export declare class SettingsService {
    private readonly settingRepo;
    constructor(settingRepo: Repository<Setting>);
    get(tenantId: string, key: string): Promise<any>;
    getGroup(tenantId: string, group: string): Promise<Record<string, any>>;
    getAll(tenantId: string): Promise<Setting[]>;
    set(tenantId: string, key: string, value: any, group?: string, type?: string): Promise<Setting>;
    setBulk(tenantId: string, entries: {
        key: string;
        value: any;
        group?: string;
    }[]): Promise<void>;
}
