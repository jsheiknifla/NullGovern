import { Module } from '@nestjs/common';
import { SystemConfigServiceImpl } from './system-config.service';

@Module({
  providers: [{
    provide: 'SystemConfigService',
    useClass: SystemConfigServiceImpl
  }],
  exports: ['SystemConfigService'],
})
export class SystemConfigModule {}
