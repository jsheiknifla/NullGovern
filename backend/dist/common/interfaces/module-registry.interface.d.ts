export interface ModuleDefinition {
    name: string;
    displayName: string;
    icon: string;
    navigationPath: string;
    permissions: string[];
    dashboardWidgets: DashboardWidgetDefinition[];
    apiPrefix: string;
    enabled: boolean;
    numberingPrefix: string;
    statuses: string[];
    searchIndex?: string;
    reports?: string[];
}
export interface DashboardWidgetDefinition {
    id: string;
    title: string;
    type: 'card' | 'chart' | 'table' | 'calendar' | 'kanban' | 'metric';
    module: string;
    config: Record<string, any>;
    defaultWidth: number;
    defaultHeight: number;
}
