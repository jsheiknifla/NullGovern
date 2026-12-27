import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { Document } from './entities/document.entity';
import { DocumentFolder } from './entities/document-folder.entity';
import { DocumentVersion } from './entities/document-version.entity';
import { DocumentAccessLog } from './entities/document-access-log.entity';
import { NumberingModule } from '../numbering/numbering.module';
import { ActivityLogModule } from '../activity-log/activity-log.module';
import { SearchModule } from '../search/search.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Document, DocumentFolder, DocumentVersion, DocumentAccessLog]),
    NumberingModule,
    ActivityLogModule,
    SearchModule,
    NotificationsModule,
  ],
  controllers: [DocumentsController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
