export type CameroonRegion =
  | 'Adamawa' | 'Centre' | 'East' | 'Far North' | 'Littoral'
  | 'North' | 'North West' | 'South' | 'South West' | 'West'

export type UserRole = 'doctor' | 'hospital' | 'admin' | 'judge' | 'super_admin'
export type UserStatus = 'active' | 'pending_approval' | 'suspended'

export interface User {
  id: string
  name: string
  role: UserRole
  region?: CameroonRegion
  licenseNumber?: string
  institutionName?: string
  court?: string
  username: string
  password: string
  status?: UserStatus
  createdAt?: string
  approvedBy?: string
  approvedAt?: string
}

export type ReportStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'registered'

export interface PersonInfo {
  firstName: string
  lastName: string
  nationalId: string
  dateOfBirth: string
  nationality: string
  occupation: string
  address: string
  region: CameroonRegion
  phone: string
}

export interface Witness {
  firstName: string
  lastName: string
  nationalId: string
  phone: string
  address: string
}

export interface ChildInfo {
  firstName: string
  lastName: string
  dateOfBirth: string
  timeOfBirth: string
  gender: 'male' | 'female'
  placeOfBirth: string
  region: CameroonRegion
  district: string
  weight: string
  isMultipleBirth: boolean
  multipleBirthOrder?: number
}

export interface ReporterInfo {
  type: 'doctor' | 'hospital'
  name: string
  licenseNumber: string
  institutionName: string
  region: CameroonRegion
  district: string
  phone: string
}

export interface VerificationStatus {
  motherVerified: boolean
  fatherVerified: boolean
  reporterVerified: boolean
}

export interface BirthReport {
  id: string
  reportNumber: string
  reporter: ReporterInfo
  child: ChildInfo
  mother: PersonInfo
  father: PersonInfo | null
  witnesses: [Witness, Witness]
  submittedAt: string
  status: ReportStatus
  adminNotes: string
  reviewedBy: string
  reviewedAt: string
  rejectionReason: string
  duplicateCheckPassed: boolean
  verificationStatus: VerificationStatus
  submittedByUserId: string
}

export interface Amendment {
  id: string
  courtOrderId: string
  courtOrderNumber: string
  caseNumber: string
  judgeName: string
  court: string
  orderDate: string
  changedFields: Record<string, { from: string; to: string }>
  reason: string
  appliedAt: string
  appliedBy: string
  hash: string
}

export interface BirthCertificate {
  id: string
  certificateNumber: string
  registrationNumber: string
  reportId: string
  child: ChildInfo
  mother: PersonInfo
  father: PersonInfo | null
  witnesses: [Witness, Witness]
  reporter: ReporterInfo
  issuedAt: string
  issuedBy: string
  issuedByName: string
  region: CameroonRegion
  hash: string
  previousHash: string
  chainIndex: number
  amendments: Amendment[]
  status: 'active' | 'amended'
}

// ── DEATH CERTIFICATE ────────────────────────────────────────────────────────

export interface DeceasedInfo {
  firstName: string
  lastName: string
  nationalId: string
  dateOfBirth: string
  gender: 'male' | 'female'
  nationality: string
  occupation: string
  address: string
  region: CameroonRegion
  maritalStatus: 'single' | 'married' | 'widowed' | 'divorced'
}

export interface DeathReport {
  id: string
  reportNumber: string
  deceased: DeceasedInfo
  dateOfDeath: string
  timeOfDeath: string
  placeOfDeath: string
  causeOfDeath: string
  mannerOfDeath: 'natural' | 'accident' | 'homicide' | 'suicide' | 'undetermined'
  informant: { name: string; relationship: string; nationalId: string; phone: string; address: string }
  reporter: ReporterInfo
  witnesses: [Witness, Witness]
  submittedAt: string
  status: ReportStatus
  adminNotes: string
  reviewedBy: string
  reviewedAt: string
  rejectionReason: string
  submittedByUserId: string
  region: CameroonRegion
}

export interface DeathCertificate {
  id: string
  certificateNumber: string
  reportId: string
  deceased: DeceasedInfo
  dateOfDeath: string
  timeOfDeath: string
  placeOfDeath: string
  causeOfDeath: string
  mannerOfDeath: string
  informant: { name: string; relationship: string; nationalId: string; phone: string; address: string }
  reporter: ReporterInfo
  witnesses: [Witness, Witness]
  issuedAt: string
  issuedBy: string
  issuedByName: string
  region: CameroonRegion
  hash: string
  previousHash: string
  chainIndex: number
  status: 'active' | 'amended'
}

// ── MARRIAGE CERTIFICATE ─────────────────────────────────────────────────────

export interface SpouseInfo {
  firstName: string
  lastName: string
  nationalId: string
  dateOfBirth: string
  nationality: string
  occupation: string
  address: string
  region: CameroonRegion
  phone: string
  maritalStatusBefore: 'single' | 'divorced' | 'widowed'
  fatherName: string
  motherName: string
}

export interface MarriageReport {
  id: string
  reportNumber: string
  spouse1: SpouseInfo
  spouse2: SpouseInfo
  dateOfMarriage: string
  placeOfMarriage: string
  typeOfMarriage: 'civil' | 'customary' | 'religious'
  officiantName: string
  officiantTitle: string
  witnesses: [Witness, Witness]
  submittedAt: string
  status: ReportStatus
  adminNotes: string
  reviewedBy: string
  reviewedAt: string
  rejectionReason: string
  submittedByUserId: string
  region: CameroonRegion
}

export interface MarriageCertificate {
  id: string
  certificateNumber: string
  reportId: string
  spouse1: SpouseInfo
  spouse2: SpouseInfo
  dateOfMarriage: string
  placeOfMarriage: string
  typeOfMarriage: string
  officiantName: string
  officiantTitle: string
  witnesses: [Witness, Witness]
  issuedAt: string
  issuedBy: string
  issuedByName: string
  region: CameroonRegion
  hash: string
  previousHash: string
  chainIndex: number
  status: 'active' | 'amended'
}

// ── SAAS PLATFORM ────────────────────────────────────────────────────────────

export type PlatformPlan = 'community' | 'starter' | 'government' | 'enterprise'
export type DeploymentStatus = 'live' | 'trial' | 'onboarding' | 'pipeline'

export interface CountryTenant {
  id: string
  name: string
  code: string
  flag: string
  capital: string
  population: number
  languages: string[]
  primaryColor: string
  secondaryColor: string
  plan: PlatformPlan
  status: DeploymentStatus
  deployedAt: string
  contactEmail: string
  adminCount: number
  stats: {
    births: number
    deaths: number
    marriages: number
    regions: number
    certificates: number
  }
  monthlyGrowth: number
  uptime: number
}

// ── SHARED ───────────────────────────────────────────────────────────────────

export interface AuthorizedChange {
  field: string
  fieldLabel: string
  currentValue: string
  newValue: string
}

export interface CourtOrder {
  id: string
  orderNumber: string
  caseNumber: string
  court: string
  judgeName: string
  judgeId: string
  certificateId: string
  certificateNumber: string
  issuedDate: string
  reason: string
  authorizedChanges: AuthorizedChange[]
  status: 'pending' | 'applied' | 'expired'
  appliedAt: string
  appliedBy: string
  appliedByName: string
}

export interface AuditEntry {
  id: string
  timestamp: string
  userId: string
  userName: string
  userRole: UserRole
  action: string
  entityType: 'report' | 'certificate' | 'court_order' | 'user' | 'system'
  entityId: string
  details: string
  region: CameroonRegion | 'National'
}

export type NotificationTarget = 'doctor' | 'hospital' | 'admin' | 'judge' | 'super_admin' | 'specific'
export type NotificationType =
  | 'report_submitted' | 'report_approved' | 'report_rejected' | 'report_registered'
  | 'certificate_issued' | 'court_order_issued' | 'court_order_applied'
  | 'amendment_applied' | 'verification_needed' | 'system'

export interface AppNotification {
  id: string
  timestamp: string
  type: NotificationType
  title: string
  message: string
  targetRole?: UserRole
  targetUserId?: string
  targetRegion?: CameroonRegion | 'National'
  entityId: string
  entityType: 'report' | 'certificate' | 'court_order' | 'system'
  actionView?: View
  actionParams?: { reportId?: string; certificateId?: string; courtOrderId?: string }
  read: boolean
  priority: 'low' | 'medium' | 'high' | 'urgent'
}

export type View =
  | 'landing'
  | 'login'
  | 'register'
  | 'platform-landing'
  | 'platform-dashboard'
  | 'doctor-dashboard'
  | 'submit-report'
  | 'submit-death-report'
  | 'submit-marriage-report'
  | 'admin-dashboard'
  | 'review-report'
  | 'review-death-report'
  | 'review-marriage-report'
  | 'certificate-view'
  | 'death-certificate-view'
  | 'marriage-certificate-view'
  | 'judge-dashboard'
  | 'issue-court-order'
  | 'verify-certificate'
  | 'public-certificate'
  | 'super-admin-dashboard'
  | 'review-court-order'
  | 'user-management'
  | 'audit-trail'
  | 'analytics'
  | 'parent-portal'
