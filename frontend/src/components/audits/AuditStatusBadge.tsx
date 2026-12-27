import React from 'react';
import { Badge } from '../ui/Badge';
import type { AuditStatus } from '../../types';

export type AuditStatusBadgeProps = {
  status: AuditStatus;
};

/**
 * Renders a badge representing an {@link AuditStatus}.
 * Unknown or undefined values fall back to a neutral badge.
 */
export const AuditStatusBadge: React.FC<AuditStatusBadgeProps> = ({ status }) => {
  const variantMap: Record<AuditStatus, 'default' | 'success' | 'warning' | 'error' | 'info' | 'purple'> = {
    Draft: 'default',
    Planned: 'info',
    Scheduled: 'info',
    'In Progress': 'warning',
    'On Hold': 'purple',
    Review: 'purple',
    Completed: 'success',
    Closed: 'success',
    Cancelled: 'error',
  } as const;

  const variant = variantMap[status] ?? 'default';
  return <Badge variant={variant}>{status}</Badge>;
};
