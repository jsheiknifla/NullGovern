import { SearchService } from './search.service';
import type { AuthenticatedUser } from '../common/interfaces';
export declare class SearchController {
    private readonly searchService;
    constructor(searchService: SearchService);
    search(user: AuthenticatedUser, q: string, modules?: string, page?: number, limit?: number): Promise<import("./search.interface").SearchResult>;
}
