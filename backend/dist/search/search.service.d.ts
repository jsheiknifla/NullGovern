import { Repository } from 'typeorm';
import { SearchIndex } from './search-index.entity';
import { ISearchService, SearchableDocument, SearchQuery, SearchResult } from './search.interface';
export declare class SearchService implements ISearchService {
    private readonly indexRepo;
    constructor(indexRepo: Repository<SearchIndex>);
    index(doc: SearchableDocument): Promise<void>;
    remove(id: string, tenantId: string): Promise<void>;
    search(query: SearchQuery): Promise<SearchResult>;
}
