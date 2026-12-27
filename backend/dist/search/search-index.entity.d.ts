export declare class SearchIndex {
    id: string;
    tenantId: string;
    module: string;
    entityType: string;
    title: string;
    description: string;
    tags: string[];
    url: string;
    meta: Record<string, any>;
    searchVector: string;
    updatedAt: Date;
}
