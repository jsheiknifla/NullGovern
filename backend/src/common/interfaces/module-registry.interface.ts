/**
 * ModuleDefinition — every pluggable module registers itself
 * via this interface in the Module Registry.
 */
export interface ModuleDefinition {
  /** Unique machine-readable name, e.g. 'governance', 'risk' */
  name: string;

  /** Human-readable label shown in navigation */
  displayName: string;

  /** Icon identifier (Lucide icon name or SVG path) */
  icon: string;

  /** Sidebar / top-nav route */
  navigationPath: string;

  /** RBAC permission keys this module introduces */
  permissions: string[];

  /** Dashboard widgets this module provides */
  dashboardWidgets: DashboardWidgetDefinition[];

  /** API route prefix, e.g. '/api/v1/governance' */
  apiPrefix: string;

  /** Whether the module is currently enabled */
  enabled: boolean;

  /** Record numbering prefix, e.g. 'GOV' */
  numberingPrefix: string;

  /** Status definitions this module supports */
  statuses: string[];

  /** Search index name */
  searchIndex?: string;

  /** Reports this module can generate */
  reports?: string[];
}

export interface DashboardWidgetDefinition {
  id: string;
  title: string;
  type: 'card' | 'chart' | 'table' | 'calendar' | 'kanban' | 'metric';
  module: string;
  config: Record<string, any>;
  defaultWidth: number;  // grid columns (1-12)
  defaultHeight: number; // grid rows
}
