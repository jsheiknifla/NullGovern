import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from './settings.entity';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting)
    private readonly settingRepo: Repository<Setting>,
  ) {}

  async get(tenantId: string, key: string): Promise<any> {
    const s = await this.settingRepo.findOne({ where: { tenantId, key } });
    return s?.value ?? null;
  }

  async getGroup(tenantId: string, group: string): Promise<Record<string, any>> {
    const settings = await this.settingRepo.find({ where: { tenantId, group } });
    return Object.fromEntries(settings.map((s) => [s.key, s.value]));
  }

  async getAll(tenantId: string): Promise<Setting[]> {
    return this.settingRepo.find({ where: { tenantId } });
  }

  async set(tenantId: string, key: string, value: any, group = 'general', type = 'string'): Promise<Setting> {
    let setting = await this.settingRepo.findOne({ where: { tenantId, key } });
    if (setting) {
      setting.value = value;
    } else {
      setting = this.settingRepo.create({ tenantId, key, value, group, type });
    }
    return this.settingRepo.save(setting);
  }

  async setBulk(tenantId: string, entries: { key: string; value: any; group?: string }[]): Promise<void> {
    await Promise.all(entries.map((e) => this.set(tenantId, e.key, e.value, e.group)));
  }
}
