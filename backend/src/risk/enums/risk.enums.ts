export enum RiskStatus {
  DRAFT = 'Draft',
  IDENTIFIED = 'Identified',
  UNDER_ASSESSMENT = 'Under Assessment',
  TREATMENT_PLANNED = 'Treatment Planned',
  MITIGATION_IN_PROGRESS = 'Mitigation In Progress',
  RESIDUAL_RISK_REVIEW = 'Residual Risk Review',
  ACCEPTED = 'Accepted',
  REJECTED = 'Rejected',
  CLOSED = 'Closed',
}

export enum LikelihoodLevel {
  VERY_LOW = 'Very Low',
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  VERY_HIGH = 'Very High',
}

export enum ImpactLevel {
  VERY_LOW = 'Very Low',
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  VERY_HIGH = 'Very High',
}

export enum TreatmentPlanStatus {
  DRAFT = 'Draft',
  PLANNED = 'Planned',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

export enum ReviewOutcome {
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  NEEDS_REWORK = 'Needs Rework',
}

export enum ApprovalStatus {
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

export enum RiskMatrixType {
  MATRIX_5X5 = '5x5',
  MATRIX_3X3 = '3x3',
  CUSTOM = 'custom',
}
