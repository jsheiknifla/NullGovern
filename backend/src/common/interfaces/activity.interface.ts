/**
 * ActivityEvent enum — the universal set of timeline events
 * that every module can emit via the Activity Log service.
 */
export enum ActivityEvent {
  RECORD_CREATED = 'record_created',
  RECORD_UPDATED = 'record_updated',
  STATUS_CHANGED = 'status_changed',
  APPROVAL_REQUESTED = 'approval_requested',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  COMMENT_ADDED = 'comment_added',
  ATTACHMENT_UPLOADED = 'attachment_uploaded',
  ASSIGNMENT_CHANGED = 'assignment_changed',
  PERMISSION_CHANGED = 'permission_changed',
  WORKFLOW_TRANSITION = 'workflow_transition',
  RECORD_ARCHIVED = 'record_archived',
  RECORD_RESTORED = 'record_restored',
}

/**
 * Payload passed to the Activity Log service when recording an event.
 */
export interface ActivityLogEntry {
  tenantId: string;
  userId: string;
  action: ActivityEvent;
  targetType: string;   // e.g. 'user', 'organization', 'policy'
  targetId: string;
  meta?: Record<string, any>;
}
