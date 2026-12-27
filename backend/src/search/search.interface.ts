export interface SearchableDocument {
  id: string;
  tenantId: string;
  module: string;       // e.g. 'users', 'policies', 'risks'
  entityType: string;
  title: string;
  description?: string;
  tags?: string[];
  meta?: Record<string, any>;
  url?: string;         // frontend navigation path
  createdAt: Date;
}

export interface SearchQuery {
  q: string;
  tenantId: string;
  modules?: string[];
  page?: number;
  limit?: number;
}

export interface SearchResult {
  items: SearchableDocument[];
  total: number;
}

export interface ISearchService {
  index(doc: SearchableDocument): Promise<void>;
  remove(id: string, tenantId: string): Promise<void>;
  search(query: SearchQuery): Promise<SearchResult>;
}
