import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SearchIndex } from './search-index.entity';
import { ISearchService, SearchableDocument, SearchQuery, SearchResult } from './search.interface';

@Injectable()
export class SearchService implements ISearchService {
  constructor(
    @InjectRepository(SearchIndex)
    private readonly indexRepo: Repository<SearchIndex>,
  ) {}

  async index(doc: SearchableDocument): Promise<void> {
    let record = await this.indexRepo.findOne({ where: { id: doc.id } });
    if (record) {
      Object.assign(record, doc);
    } else {
      record = this.indexRepo.create({ ...doc });
    }
    await this.indexRepo.save(record);
  }

  async remove(id: string, tenantId: string): Promise<void> {
    await this.indexRepo.delete({ id, tenantId });
  }

  async search(query: SearchQuery): Promise<SearchResult> {
    const { q, tenantId, modules, page = 1, limit = 20 } = query;

    const qb = this.indexRepo
      .createQueryBuilder('si')
      .where('si.tenantId = :tenantId', { tenantId })
      .andWhere(
        '(si.title ILIKE :q OR si.description ILIKE :q)',
        { q: `%${q}%` },
      );

    if (modules?.length) {
      qb.andWhere('si.module IN (:...modules)', { modules });
    }

    qb.orderBy('si.updatedAt', 'DESC').skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items: items as any, total };
  }
}
