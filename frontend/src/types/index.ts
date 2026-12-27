export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  jobTitle?: string;
  department?: string;
  emailVerified: boolean;
  isActive: boolean;
  tenantId: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface Organization {
  id: string;
  name: string;
  domain?: string;
  description?: string;
  logoUrl?: string;
  industry?: string;
  size?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  contactEmail?: string;
  subscriptionPlan: string;
  isActive: boolean;
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  isSystemRole: boolean;
  permissions: Permission[];
  tenantId: string;
}

export interface Permission {
  id: string;
  name: string;
  description?: string;
  module: string;
  action: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  targetType: string;
  targetId: string;
  timestamp: string;
  meta?: Record<string, any>;
}

// ── Documents ────────────────────────────────────────────────
export type DocumentType = 'policy' | 'sop' | 'standard' | 'guideline' | 'form' | 'template' | 'agreement' | 'contract' | 'evidence' | 'report' | 'manual' | 'custom';
export type DocumentStatus = 'draft' | 'under_review' | 'pending_approval' | 'approved' | 'published' | 'archived' | 'rejected';
export type ConfidentialityLevel = 'public' | 'internal' | 'confidential' | 'restricted';

export interface DocumentFolder {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  path: string;
  confidentialityLevel: ConfidentialityLevel;
  allowedRoles?: string[];
  children?: DocumentFolder[];
  tenantId: string;
  createdAt: string;
}

export interface Document {
  id: string;
  documentNumber: string;
  title: string;
  description?: string;
  documentType: DocumentType;
  category?: string;
  department?: string;
  ownerId?: string;
  approverId?: string;
  reviewerId?: string;
  documentStatus: DocumentStatus;
  confidentialityLevel: ConfidentialityLevel;
  effectiveDate?: string;
  expiryDate?: string;
  reviewDate?: string;
  tags?: string[];
  folderId?: string;
  folder?: DocumentFolder;
  fileUrl?: string;
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
  currentVersionNumber: number;
  versions?: DocumentVersion[];
  tenantId: string;
  createdBy?: string;
  createdAt: string;
  updatedBy?: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  versionLabel: string;
  fileUrl: string;
  fileName: string;
  mimeType?: string;
  fileSize?: number;
  changeLog?: string;
  isCurrent: boolean;
  createdBy?: string;
  createdAt: string;
}

export interface DocumentDashboard {
  total: number;
  pendingApproval: number;
  draft: number;
  approved: number;
  recentlyUpdated: Document[];
  expiringSoon: Document[];
  recentlyViewed: any[];
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  statusCode: number;
  errors?: any[];
}

// ── Team Members ────────────────────────────────────────────
export type EmploymentStatus = 'active' | 'on_leave' | 'suspended' | 'terminated';
export type EmploymentType = 'Full Time' | 'Part Time' | 'Intern' | 'Volunteer' | 'Contract';
export type AvailabilityStatus = 'Available' | 'Busy' | 'Out of Office';

export interface TeamMember {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department: string;
  position: string;
  orgRole?: string;
  joiningDate?: string;
  employmentStatus: EmploymentStatus;
  employmentType?: EmploymentType;
  profilePhotoUrl?: string;
  notes?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  skills?: string[];
  availabilityStatus?: AvailabilityStatus;
  isActive: boolean;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface TeamMemberQueryParams {
  q?: string;
  department?: string;
  employmentStatus?: EmploymentStatus;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface TeamMembersResponse {
  data: TeamMember[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ── Interns ───────────────────────────────────────────────────
export type InternshipStatus = 'active' | 'completed' | 'on_hold' | 'terminated';
export type CertificateStatus = 'pending' | 'generated' | 'issued';

export interface Intern {
  id: string;
  internName: string;
  employeeId?: string;
  email: string;
  phone?: string;
  college?: string;
  department: string;
  mentor?: string;
  internshipRole?: string;
  startDate?: string;
  endDate?: string;
  duration?: string;
  attendancePercentage: number;
  progressPercentage: number;
  certificateStatus: CertificateStatus;
  internshipStatus: InternshipStatus;
  remarks?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

// ── Audits ────────────────────────────────────────────────────
export type AuditType = 'Internal' | 'External' | 'Compliance' | 'Security' | 'ISO' | 'Vendor' | 'Financial' | 'Operational';
export type AuditStatus = 'Draft' | 'Planned' | 'Scheduled' | 'In Progress' | 'On Hold' | 'Review' | 'Completed' | 'Closed' | 'Cancelled';
export type AuditPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Audit {
  id: string;
  auditNumber: string;
  title: string;
  description?: string;
  auditType: AuditType;
  departmentId?: string;
  ownerId?: string;
  leadAuditorId?: string;
  status: AuditStatus;
  priority: AuditPriority;
  startDate?: string;
  endDate?: string;
  completionDate?: string;
  scope?: string;
  objectives?: string;
  methodology?: string;
  overallScore?: number;
  remarks?: string;
  findingsCount: number;
  tenantId: string;
  createdBy?: string;
  createdAt: string;
  updatedBy?: string;
  updatedAt: string;
  deletedAt?: string;
  deletedBy?: string;
  version?: number;
  findings?: AuditFinding[];
}

export interface AuditQueryParams {
  q?: string;
  status?: string;
  priority?: string;
  auditType?: string;
  departmentId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// ── Audit Findings ────────────────────────────────────────────
export type FindingSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type FindingStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface AuditFinding {
  id: string;
  auditId: string;
  tenantId: string;
  title: string;
  description?: string;
  severity: FindingSeverity;
  status: FindingStatus;
  assignedTo?: string;
  dueDate?: string;
  resolution?: string;
  evidenceDocumentIds: string[];
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  deletedBy?: string;
  version?: number;
  audit?: Audit;
}

// ── Risks ─────────────────────────────────────────────────────
export type RiskStatus = 'Draft' | 'Identified' | 'Under Assessment' | 'Treatment Planned' | 'Mitigation In Progress' | 'Residual Risk Review' | 'Accepted' | 'Rejected' | 'Closed';
export type LikelihoodLevel = 'Almost Certain' | 'Likely' | 'Possible' | 'Unlikely' | 'Rare';
export type ImpactLevel = 'Insignificant' | 'Minor' | 'Moderate' | 'Major' | 'Critical';

export interface RiskCategory {
  id: string;
  name: string;
  description?: string;
  tenantId: string;
  createdAt: string;
}

export interface Risk {
  id: string;
  title: string;
  description?: string;
  category_id?: string;
  category?: RiskCategory;
  owner_id?: string;
  status: RiskStatus;
  likelihood_score?: number;
  impact_score?: number;
  inherent_score?: number;
  residual_score?: number;
  createdBy?: string;
  createdAt: string;
  updatedBy?: string;
  updatedAt: string;
  deletedAt?: string;
  deletedBy?: string;
  version: number;
  tenantId: string;
}

export interface RiskQueryParams {
  q?: string;
  status?: string;
  category_id?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}


