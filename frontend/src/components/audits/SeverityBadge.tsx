import React from 'react';
import { Badge } from '../ui/Badge';
import type { FindingSeverity } from '../../types';

export type SeverityBadgeProps = {
  severity: FindingSeverity;
};

/**
 * Renders a badge representing a {@link FindingSeverity}.
 * Unknown values fall back to a neutral badge.
 */
export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  const variantMap: Record<FindingSeverity, 'default' | 'info' | 'warning' | 'error' | 'purple'> = {
    Low: 'info',
    Medium: 'warning',
    High: 'error',
    Critical: 'purple',
  } as const;

  const variant = variantMap[severity] ?? 'default';
  return <Badge variant={variant}>{severity}</Badge>;
};
