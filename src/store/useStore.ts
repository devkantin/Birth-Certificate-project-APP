import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  User, BirthReport, BirthCertificate, CourtOrder, AuditEntry,
  AppNotification, ReportStatus, View, CameroonRegion, VerificationStatus, UserRole,
  DeathReport, DeathCertificate, MarriageReport, MarriageCertificate, CountryTenant,
} from '../types'
import {
  MOCK_USERS, MOCK_REPORTS, MOCK_CERTIFICATES, MOCK_COURT_ORDERS, MOCK_AUDIT_LOG, MOCK_NOTIFICATIONS,
  MOCK_DEATH_REPORTS, MOCK_DEATH_CERTIFICATES, MOCK_MARRIAGE_REPORTS, MOCK_MARRIAGE_CERTIFICATES, MOCK_COUNTRY_TENANTS,
} from '../data/mockData'
import { generateHash } from '../utils/hash'
import { generateCertificateNumber, generateReportNumber, generateOrderNumber } from '../utils/format'
import { REGION_CODES } from '../data/cameroon'

interface NavigationParams {
  reportId?: string
  certificateId?: string
  courtOrderId?: string
  certificateNumber?: string
  deathReportId?: string
  deathCertificateId?: string
  marriageReportId?: string
  marriageCertificateId?: string
}

interface RegistryStore {
  currentUser: User | null
  users: User[]
  login: (username: string, password: string) => boolean
  logout: () => void
  registerUser: (data: { name: string; username: string; password: string; role: UserRole; region?: CameroonRegion; licenseNumber?: string; institutionName?: string; court?: string }) => { ok: boolean; reason?: string }
  approveUser: (userId: string) => void
  rejectUser: (userId: string) => void

  currentView: View
  selectedReportId: string | null
  selectedCertificateId: string | null
  selectedCourtOrderId: string | null
  selectedDeathReportId: string | null
  selectedDeathCertificateId: string | null
  selectedMarriageReportId: string | null
  selectedMarriageCertificateId: string | null
  navigate: (view: View, params?: NavigationParams) => void

  reports: BirthReport[]
  addReport: (data: Omit<BirthReport, 'id' | 'reportNumber' | 'submittedAt' | 'status' | 'adminNotes' | 'reviewedBy' | 'reviewedAt' | 'rejectionReason' | 'duplicateCheckPassed' | 'verificationStatus'> & { duplicateCheckPassed: boolean }) => BirthReport
  updateReportStatus: (id: string, status: ReportStatus, notes?: string, rejectionReason?: string) => void
  setFieldVerification: (id: string, field: keyof VerificationStatus, value: boolean) => void
  setAdminNotes: (id: string, notes: string) => void

  certificates: BirthCertificate[]
  registerCertificate: (reportId: string) => BirthCertificate | null
  applyCourtOrderToChain: (orderId: string) => { ok: boolean; reason?: string }

  courtOrders: CourtOrder[]
  addCourtOrder: (data: Omit<CourtOrder, 'id' | 'orderNumber' | 'status' | 'appliedAt' | 'appliedBy' | 'appliedByName'>) => CourtOrder
  rejectCourtOrder: (orderId: string, reason: string) => void

  // Death module
  deathReports: DeathReport[]
  deathCertificates: DeathCertificate[]
  addDeathReport: (data: Omit<DeathReport, 'id' | 'reportNumber' | 'submittedAt' | 'status' | 'adminNotes' | 'reviewedBy' | 'reviewedAt' | 'rejectionReason'>) => DeathReport
  updateDeathReportStatus: (id: string, status: ReportStatus, notes?: string, rejectionReason?: string) => void
  registerDeathCertificate: (reportId: string) => DeathCertificate | null

  // Marriage module
  marriageReports: MarriageReport[]
  marriageCertificates: MarriageCertificate[]
  addMarriageReport: (data: Omit<MarriageReport, 'id' | 'reportNumber' | 'submittedAt' | 'status' | 'adminNotes' | 'reviewedBy' | 'reviewedAt' | 'rejectionReason'>) => MarriageReport
  updateMarriageReportStatus: (id: string, status: ReportStatus, notes?: string, rejectionReason?: string) => void
  registerMarriageCertificate: (reportId: string) => MarriageCertificate | null

  // SaaS platform
  countryTenants: CountryTenant[]

  auditLog: AuditEntry[]
  addAudit: (entry: Omit<AuditEntry, 'id' | 'timestamp'>) => void

  notifications: AppNotification[]
  addNotification: (n: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void
  markNotificationRead: (id: string) => void
  markAllRead: (targetUserId: string, targetRole?: string) => void
  getMyNotifications: (userId: string, role: string, region?: string) => AppNotification[]
}

export const useStore = create<RegistryStore>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: MOCK_USERS,
      reports: MOCK_REPORTS,
      certificates: MOCK_CERTIFICATES,
      courtOrders: MOCK_COURT_ORDERS,
      deathReports: MOCK_DEATH_REPORTS,
      deathCertificates: MOCK_DEATH_CERTIFICATES,
      marriageReports: MOCK_MARRIAGE_REPORTS,
      marriageCertificates: MOCK_MARRIAGE_CERTIFICATES,
      countryTenants: MOCK_COUNTRY_TENANTS,
      auditLog: MOCK_AUDIT_LOG,
      notifications: MOCK_NOTIFICATIONS,
      currentView: 'landing',
      selectedReportId: null,
      selectedCertificateId: null,
      selectedCourtOrderId: null,
      selectedDeathReportId: null,
      selectedDeathCertificateId: null,
      selectedMarriageReportId: null,
      selectedMarriageCertificateId: null,

      login: (username, password) => {
        const user = get().users.find(u => u.username === username && u.password === password)
        if (!user) return false
        // Block pending or suspended accounts
        if (user.status === 'pending_approval' || user.status === 'suspended') return false
        set({ currentUser: user })
        get().addAudit({
          userId: user.id, userName: user.name, userRole: user.role,
          action: 'USER_LOGIN', entityType: 'system', entityId: user.id,
          details: `User ${user.name} logged in as ${user.role}`,
          region: user.region ?? 'National',
        })
        const viewMap: Record<User['role'], View> = {
          doctor: 'doctor-dashboard', hospital: 'doctor-dashboard',
          admin: 'admin-dashboard', judge: 'judge-dashboard', super_admin: 'super-admin-dashboard',
        }
        set({ currentView: viewMap[user.role] })
        return true
      },

      logout: () => {
        const user = get().currentUser
        if (user) {
          get().addAudit({
            userId: user.id, userName: user.name, userRole: user.role,
            action: 'USER_LOGOUT', entityType: 'system', entityId: user.id,
            details: `User ${user.name} logged out`,
            region: user.region ?? 'National',
          })
        }
        set({ currentUser: null, currentView: 'landing', selectedReportId: null })
      },

      registerUser: (data) => {
        const { users } = get()
        if (users.some(u => u.username === data.username)) {
          return { ok: false, reason: 'This username is already taken. Please choose another.' }
        }
        const newUser: User = {
          ...data,
          id: `usr-${Date.now()}`,
          status: 'pending_approval',
          createdAt: new Date().toISOString(),
        }
        set(state => ({ users: [...state.users, newUser] }))
        // Notify super_admin of new account pending approval
        get().addNotification({
          type: 'system',
          title: 'New Account Pending Approval',
          message: `${data.name} (${data.role}) has registered and is awaiting your approval before they can log in.`,
          targetRole: 'super_admin',
          entityId: newUser.id, entityType: 'system',
          actionView: 'user-management',
          priority: 'high',
        })
        return { ok: true }
      },

      approveUser: (userId) => {
        const admin = get().currentUser
        if (!admin || admin.role !== 'super_admin') return
        set(state => ({
          users: state.users.map(u =>
            u.id === userId ? { ...u, status: 'active', approvedBy: admin.id, approvedAt: new Date().toISOString() } : u,
          ),
        }))
        get().addAudit({
          userId: admin.id, userName: admin.name, userRole: admin.role,
          action: 'USER_APPROVED', entityType: 'user', entityId: userId,
          details: `Account approved by Super Administrator`,
          region: 'National',
        })
      },

      rejectUser: (userId) => {
        const admin = get().currentUser
        if (!admin || admin.role !== 'super_admin') return
        set(state => ({
          users: state.users.map(u =>
            u.id === userId ? { ...u, status: 'suspended' } : u,
          ),
        }))
        get().addAudit({
          userId: admin.id, userName: admin.name, userRole: admin.role,
          action: 'USER_REJECTED', entityType: 'user', entityId: userId,
          details: `Account registration rejected by Super Administrator`,
          region: 'National',
        })
      },

      navigate: (view, params = {}) => {
        set({
          currentView: view,
          selectedReportId: params.reportId ?? null,
          selectedCertificateId: params.certificateId ?? null,
          selectedCourtOrderId: params.courtOrderId ?? null,
          selectedDeathReportId: params.deathReportId ?? null,
          selectedDeathCertificateId: params.deathCertificateId ?? null,
          selectedMarriageReportId: params.marriageReportId ?? null,
          selectedMarriageCertificateId: params.marriageCertificateId ?? null,
        })
      },

      addReport: (data) => {
        const { reports } = get()
        const newReport: BirthReport = {
          ...data,
          id: `rpt-${Date.now()}`,
          reportNumber: generateReportNumber(reports.length + 1),
          submittedAt: new Date().toISOString(),
          status: 'pending',
          adminNotes: '', reviewedBy: '', reviewedAt: '', rejectionReason: '',
          verificationStatus: { motherVerified: false, fatherVerified: false, reporterVerified: false },
        }
        set(state => ({ reports: [...state.reports, newReport] }))
        const user = get().currentUser!
        get().addAudit({
          userId: user.id, userName: user.name, userRole: user.role,
          action: 'REPORT_SUBMITTED', entityType: 'report', entityId: newReport.id,
          details: `Birth report ${newReport.reportNumber} submitted for ${newReport.child.firstName} ${newReport.child.lastName} (DOB ${newReport.child.dateOfBirth})`,
          region: newReport.reporter.region,
        })
        // Notify admins of this region
        get().addNotification({
          type: 'report_submitted',
          title: 'New Birth Report Submitted',
          message: `${user.name} submitted ${newReport.reportNumber} for ${newReport.child.firstName} ${newReport.child.lastName}. Awaiting review.`,
          targetRole: 'admin',
          targetRegion: newReport.reporter.region,
          entityId: newReport.id, entityType: 'report',
          actionView: 'review-report', actionParams: { reportId: newReport.id },
          priority: 'high',
        })
        return newReport
      },

      updateReportStatus: (id, status, notes, rejectionReason) => {
        const user = get().currentUser!
        set(state => ({
          reports: state.reports.map(r =>
            r.id === id
              ? { ...r, status, adminNotes: notes ?? r.adminNotes, rejectionReason: rejectionReason ?? r.rejectionReason, reviewedBy: user.id, reviewedAt: new Date().toISOString() }
              : r,
          ),
        }))
        const report = get().reports.find(r => r.id === id)!
        get().addAudit({
          userId: user.id, userName: user.name, userRole: user.role,
          action: `REPORT_${status.toUpperCase()}`,
          entityType: 'report', entityId: id,
          details: `Report ${report.reportNumber} status changed to ${status}. ${notes ?? ''}`,
          region: report.reporter.region,
        })
        // Notify the submitting doctor when approved, rejected, or registered
        if (['approved', 'rejected', 'registered'].includes(status)) {
          const titleMap: Record<string, string> = {
            approved: 'Birth Report Approved',
            rejected: 'Birth Report Rejected',
            registered: 'Birth Certificate Issued',
          }
          const msgMap: Record<string, string> = {
            approved: `Your report ${report.reportNumber} for ${report.child.firstName} ${report.child.lastName} was approved. Certificate will be issued shortly.`,
            rejected: `Your report ${report.reportNumber} was rejected. Reason: ${rejectionReason ?? 'See admin notes.'}`,
            registered: `Certificate issued for ${report.child.firstName} ${report.child.lastName} (${report.reportNumber}). Record is now immutable.`,
          }
          get().addNotification({
            type: status === 'approved' ? 'report_approved' : status === 'rejected' ? 'report_rejected' : 'certificate_issued',
            title: titleMap[status],
            message: msgMap[status],
            targetUserId: report.submittedByUserId,
            entityId: id, entityType: 'report',
            actionView: 'doctor-dashboard',
            priority: status === 'rejected' ? 'high' : 'medium',
          })
        }
      },

      setFieldVerification: (id, field, value) => {
        set(state => ({
          reports: state.reports.map(r =>
            r.id === id ? { ...r, verificationStatus: { ...r.verificationStatus, [field]: value } } : r,
          ),
        }))
        const report = get().reports.find(r => r.id === id)
        if (report?.status === 'pending') get().updateReportStatus(id, 'under_review')
      },

      setAdminNotes: (id, notes) => {
        set(state => ({ reports: state.reports.map(r => r.id === id ? { ...r, adminNotes: notes } : r) }))
      },

      registerCertificate: (reportId) => {
        const { reports, certificates, currentUser } = get()
        if (!currentUser) return null
        const report = reports.find(r => r.id === reportId)
        if (!report || report.status !== 'approved') return null

        const regionCerts = certificates.filter(c => c.region === report.reporter.region)
        const allCertCount = certificates.length
        const lastHash = allCertCount > 0 ? certificates[allCertCount - 1].hash : '0'.repeat(64)

        const certData = {
          certificateNumber: generateCertificateNumber(report.reporter.region, regionCerts.length),
          registrationNumber: `REG-${REGION_CODES[report.reporter.region as CameroonRegion]}-${new Date().getFullYear()}-${(regionCerts.length + 1).toString().padStart(3, '0')}`,
          reportId,
          child: report.child, mother: report.mother, father: report.father,
          witnesses: report.witnesses, reporter: report.reporter,
          issuedAt: new Date().toISOString(),
          issuedBy: currentUser.id, issuedByName: currentUser.name,
          region: report.reporter.region, chainIndex: allCertCount,
          amendments: [] as [], status: 'active' as const,
        }

        const newCert: BirthCertificate = {
          id: `cert-${Date.now()}`,
          ...certData,
          hash: generateHash(certData, lastHash),
          previousHash: lastHash,
        }

        set(state => ({ certificates: [...state.certificates, newCert] }))
        get().updateReportStatus(reportId, 'registered', 'Certificate issued and hash locked.')
        get().addAudit({
          userId: currentUser.id, userName: currentUser.name, userRole: currentUser.role,
          action: 'CERTIFICATE_ISSUED', entityType: 'certificate', entityId: newCert.id,
          details: `Certificate ${newCert.certificateNumber} issued for ${newCert.child.firstName} ${newCert.child.lastName}. Hash: ${newCert.hash.substring(0, 16)}...`,
          region: newCert.region,
        })
        return newCert
      },

      addCourtOrder: (data) => {
        const { courtOrders, currentUser } = get()
        if (!currentUser) throw new Error('Not authenticated')
        const newOrder: CourtOrder = {
          ...data,
          id: `co-${Date.now()}`,
          orderNumber: generateOrderNumber(courtOrders.length + 1),
          status: 'pending',
          appliedAt: '', appliedBy: '', appliedByName: '',
        }
        set(state => ({ courtOrders: [...state.courtOrders, newOrder] }))
        get().addAudit({
          userId: currentUser.id, userName: currentUser.name, userRole: currentUser.role,
          action: 'COURT_ORDER_ISSUED', entityType: 'court_order', entityId: newOrder.id,
          details: `Court order ${newOrder.orderNumber} issued for certificate ${newOrder.certificateNumber}. Case: ${newOrder.caseNumber}`,
          region: currentUser.region ?? 'National',
        })
        // Notify super_admin — they are the only one who can apply it
        get().addNotification({
          type: 'court_order_issued',
          title: 'Court Order Requires Your Action',
          message: `Judge ${currentUser.name} issued court order ${newOrder.orderNumber} for certificate ${newOrder.certificateNumber}. Review and apply the authorized changes.`,
          targetRole: 'super_admin',
          entityId: newOrder.id, entityType: 'court_order',
          actionView: 'review-court-order', actionParams: { courtOrderId: newOrder.id },
          priority: 'urgent',
        })
        return newOrder
      },

      applyCourtOrderToChain: (orderId) => {
        const { courtOrders, certificates, currentUser } = get()
        if (!currentUser) return { ok: false, reason: 'Not authenticated' }
        // ENFORCEMENT: only super_admin can apply court orders
        if (currentUser.role !== 'super_admin') {
          return { ok: false, reason: 'Only the Super Administrator can apply court orders. This action has been blocked and logged.' }
        }
        const order = courtOrders.find(o => o.id === orderId)
        if (!order || order.status !== 'pending') return { ok: false, reason: 'Order not found or already applied.' }
        const cert = certificates.find(c => c.id === order.certificateId)
        if (!cert) return { ok: false, reason: 'Associated certificate not found.' }

        const changedFields: Record<string, { from: string; to: string }> = {}
        order.authorizedChanges.forEach(ch => { changedFields[ch.field] = { from: ch.currentValue, to: ch.newValue } })

        const amendment = {
          id: `amd-${Date.now()}`,
          courtOrderId: order.id, courtOrderNumber: order.orderNumber,
          caseNumber: order.caseNumber, judgeName: order.judgeName, court: order.court,
          orderDate: order.issuedDate, changedFields, reason: order.reason,
          appliedAt: new Date().toISOString(), appliedBy: currentUser.id,
          hash: generateHash(changedFields, cert.hash),
        }

        set(state => ({
          certificates: state.certificates.map(c =>
            c.id === cert.id ? { ...c, amendments: [...c.amendments, amendment], status: 'amended' } : c,
          ),
          courtOrders: state.courtOrders.map(o =>
            o.id === orderId ? { ...o, status: 'applied', appliedAt: new Date().toISOString(), appliedBy: currentUser.id, appliedByName: currentUser.name } : o,
          ),
        }))

        get().addAudit({
          userId: currentUser.id, userName: currentUser.name, userRole: currentUser.role,
          action: 'AMENDMENT_APPLIED', entityType: 'certificate', entityId: cert.id,
          details: `[SUPER ADMIN] Amendment applied to ${cert.certificateNumber} per court order ${order.orderNumber}. Fields: ${order.authorizedChanges.map(c => c.fieldLabel).join(', ')}`,
          region: 'National',
        })

        // Notify the issuing judge that their order was applied
        get().addNotification({
          type: 'court_order_applied',
          title: 'Your Court Order Has Been Applied',
          message: `Super Administrator applied court order ${order.orderNumber}. Certificate ${cert.certificateNumber} has been amended per your judicial authorization.`,
          targetUserId: order.judgeId,
          entityId: order.id, entityType: 'court_order',
          actionView: 'judge-dashboard',
          priority: 'medium',
        })

        // Notify admin of the affected region
        get().addNotification({
          type: 'amendment_applied',
          title: 'Certificate Amended by Court Order',
          message: `Certificate ${cert.certificateNumber} in your region was amended per court order ${order.orderNumber} (${order.caseNumber}). Changes: ${order.authorizedChanges.map(c => `${c.fieldLabel}: "${c.currentValue}" → "${c.newValue}"`).join(', ')}.`,
          targetRole: 'admin',
          targetRegion: cert.region,
          entityId: cert.id, entityType: 'certificate',
          actionView: 'certificate-view', actionParams: { certificateId: cert.id },
          priority: 'medium',
        })

        return { ok: true }
      },

      rejectCourtOrder: (orderId, reason) => {
        const { currentUser } = get()
        if (!currentUser || currentUser.role !== 'super_admin') return
        const order = get().courtOrders.find(o => o.id === orderId)
        if (!order || order.status !== 'pending') return
        set(state => ({
          courtOrders: state.courtOrders.map(o =>
            o.id === orderId ? { ...o, status: 'expired' } : o,
          ),
        }))
        get().addAudit({
          userId: currentUser.id, userName: currentUser.name, userRole: currentUser.role,
          action: 'COURT_ORDER_REJECTED', entityType: 'court_order', entityId: orderId,
          details: `[SUPER ADMIN] Court order ${order.orderNumber} rejected. Reason: ${reason}`,
          region: 'National',
        })
        // Notify the judge
        get().addNotification({
          type: 'system',
          title: 'Court Order Rejected',
          message: `Your court order ${order.orderNumber} was reviewed and rejected by the Super Administrator. Reason: ${reason}`,
          targetUserId: order.judgeId,
          entityId: orderId, entityType: 'court_order',
          actionView: 'judge-dashboard',
          priority: 'high',
        })
      },

      // ── DEATH MODULE ─────────────────────────────────────────────────────────

      addDeathReport: (data) => {
        const { deathReports, currentUser } = get()
        if (!currentUser) throw new Error('Not authenticated')
        const seq = deathReports.length + 1
        const newReport: DeathReport = {
          ...data,
          id: `drpt-${Date.now()}`,
          reportNumber: `CMR-DTH-${new Date().getFullYear()}-${seq.toString().padStart(6, '0')}`,
          submittedAt: new Date().toISOString(),
          status: 'pending',
          adminNotes: '', reviewedBy: '', reviewedAt: '', rejectionReason: '',
        }
        set(state => ({ deathReports: [...state.deathReports, newReport] }))
        get().addAudit({
          userId: currentUser.id, userName: currentUser.name, userRole: currentUser.role,
          action: 'DEATH_REPORT_SUBMITTED', entityType: 'report', entityId: newReport.id,
          details: `Death report ${newReport.reportNumber} submitted for ${newReport.deceased.firstName} ${newReport.deceased.lastName} (DOD ${newReport.dateOfDeath})`,
          region: newReport.region,
        })
        get().addNotification({
          type: 'report_submitted',
          title: 'New Death Report Submitted',
          message: `${currentUser.name} submitted ${newReport.reportNumber} for ${newReport.deceased.firstName} ${newReport.deceased.lastName}. Awaiting review.`,
          targetRole: 'admin',
          targetRegion: newReport.region,
          entityId: newReport.id, entityType: 'report',
          actionView: 'review-death-report', actionParams: { reportId: newReport.id },
          priority: 'high',
        })
        return newReport
      },

      updateDeathReportStatus: (id, status, notes, rejectionReason) => {
        const user = get().currentUser!
        set(state => ({
          deathReports: state.deathReports.map(r =>
            r.id === id
              ? { ...r, status, adminNotes: notes ?? r.adminNotes, rejectionReason: rejectionReason ?? r.rejectionReason, reviewedBy: user.id, reviewedAt: new Date().toISOString() }
              : r,
          ),
        }))
        const report = get().deathReports.find(r => r.id === id)!
        get().addAudit({
          userId: user.id, userName: user.name, userRole: user.role,
          action: `DEATH_REPORT_${status.toUpperCase()}`,
          entityType: 'report', entityId: id,
          details: `Death report ${report.reportNumber} status → ${status}`,
          region: report.region,
        })
        if (['approved', 'rejected', 'registered'].includes(status)) {
          get().addNotification({
            type: status === 'registered' ? 'certificate_issued' : status === 'approved' ? 'report_approved' : 'report_rejected',
            title: status === 'registered' ? 'Death Certificate Issued' : status === 'approved' ? 'Death Report Approved' : 'Death Report Rejected',
            message: status === 'rejected'
              ? `Your death report ${report.reportNumber} was rejected. Reason: ${rejectionReason ?? 'See admin notes.'}`
              : `Death certificate issued for ${report.deceased.firstName} ${report.deceased.lastName} (${report.reportNumber}).`,
            targetUserId: report.submittedByUserId,
            entityId: id, entityType: 'report',
            actionView: 'doctor-dashboard',
            priority: status === 'rejected' ? 'high' : 'medium',
          })
        }
      },

      registerDeathCertificate: (reportId) => {
        const { deathReports, deathCertificates, currentUser } = get()
        if (!currentUser) return null
        const report = deathReports.find(r => r.id === reportId)
        if (!report || report.status !== 'approved') return null

        const allCount = deathCertificates.length
        const lastHash = allCount > 0 ? deathCertificates[allCount - 1].hash : '0'.repeat(64)
        const regionCode = REGION_CODES[report.region as CameroonRegion] ?? 'NAT'
        const regionCount = deathCertificates.filter(c => c.region === report.region).length

        const certData = {
          certificateNumber: `CMR/${regionCode}/DTH/${new Date().getFullYear()}/${(regionCount + 1).toString().padStart(6, '0')}`,
          reportId,
          deceased: report.deceased,
          dateOfDeath: report.dateOfDeath,
          timeOfDeath: report.timeOfDeath,
          placeOfDeath: report.placeOfDeath,
          causeOfDeath: report.causeOfDeath,
          mannerOfDeath: report.mannerOfDeath,
          informant: report.informant,
          reporter: report.reporter,
          witnesses: report.witnesses,
          issuedAt: new Date().toISOString(),
          issuedBy: currentUser.id, issuedByName: currentUser.name,
          region: report.region, chainIndex: allCount,
          status: 'active' as const,
        }
        const newCert: DeathCertificate = {
          id: `dcert-${Date.now()}`,
          ...certData,
          hash: generateHash(certData, lastHash),
          previousHash: lastHash,
        }
        set(state => ({ deathCertificates: [...state.deathCertificates, newCert] }))
        get().updateDeathReportStatus(reportId, 'registered', 'Death certificate issued and hash locked.')
        get().addAudit({
          userId: currentUser.id, userName: currentUser.name, userRole: currentUser.role,
          action: 'DEATH_CERTIFICATE_ISSUED', entityType: 'certificate', entityId: newCert.id,
          details: `Death certificate ${newCert.certificateNumber} issued for ${newCert.deceased.firstName} ${newCert.deceased.lastName}.`,
          region: newCert.region,
        })
        return newCert
      },

      // ── MARRIAGE MODULE ───────────────────────────────────────────────────────

      addMarriageReport: (data) => {
        const { marriageReports, currentUser } = get()
        if (!currentUser) throw new Error('Not authenticated')
        const seq = marriageReports.length + 1
        const newReport: MarriageReport = {
          ...data,
          id: `mrpt-${Date.now()}`,
          reportNumber: `CMR-MAR-${new Date().getFullYear()}-${seq.toString().padStart(6, '0')}`,
          submittedAt: new Date().toISOString(),
          status: 'pending',
          adminNotes: '', reviewedBy: '', reviewedAt: '', rejectionReason: '',
        }
        set(state => ({ marriageReports: [...state.marriageReports, newReport] }))
        get().addAudit({
          userId: currentUser.id, userName: currentUser.name, userRole: currentUser.role,
          action: 'MARRIAGE_REPORT_SUBMITTED', entityType: 'report', entityId: newReport.id,
          details: `Marriage report ${newReport.reportNumber} submitted for ${newReport.spouse1.firstName} ${newReport.spouse1.lastName} & ${newReport.spouse2.firstName} ${newReport.spouse2.lastName}`,
          region: newReport.region,
        })
        get().addNotification({
          type: 'report_submitted',
          title: 'New Marriage Report Submitted',
          message: `${currentUser.name} submitted ${newReport.reportNumber} for ${newReport.spouse1.firstName} ${newReport.spouse1.lastName} & ${newReport.spouse2.firstName} ${newReport.spouse2.lastName}. Awaiting review.`,
          targetRole: 'admin',
          targetRegion: newReport.region,
          entityId: newReport.id, entityType: 'report',
          actionView: 'review-marriage-report', actionParams: { reportId: newReport.id },
          priority: 'high',
        })
        return newReport
      },

      updateMarriageReportStatus: (id, status, notes, rejectionReason) => {
        const user = get().currentUser!
        set(state => ({
          marriageReports: state.marriageReports.map(r =>
            r.id === id
              ? { ...r, status, adminNotes: notes ?? r.adminNotes, rejectionReason: rejectionReason ?? r.rejectionReason, reviewedBy: user.id, reviewedAt: new Date().toISOString() }
              : r,
          ),
        }))
        const report = get().marriageReports.find(r => r.id === id)!
        get().addAudit({
          userId: user.id, userName: user.name, userRole: user.role,
          action: `MARRIAGE_REPORT_${status.toUpperCase()}`,
          entityType: 'report', entityId: id,
          details: `Marriage report ${report.reportNumber} status → ${status}`,
          region: report.region,
        })
        if (['approved', 'rejected', 'registered'].includes(status)) {
          get().addNotification({
            type: status === 'registered' ? 'certificate_issued' : status === 'approved' ? 'report_approved' : 'report_rejected',
            title: status === 'registered' ? 'Marriage Certificate Issued' : status === 'approved' ? 'Marriage Report Approved' : 'Marriage Report Rejected',
            message: status === 'rejected'
              ? `Marriage report ${report.reportNumber} was rejected. Reason: ${rejectionReason ?? 'See admin notes.'}`
              : `Marriage certificate issued for ${report.spouse1.firstName} ${report.spouse1.lastName} & ${report.spouse2.firstName} ${report.spouse2.lastName}.`,
            targetUserId: report.submittedByUserId,
            entityId: id, entityType: 'report',
            actionView: 'judge-dashboard',
            priority: status === 'rejected' ? 'high' : 'medium',
          })
        }
      },

      registerMarriageCertificate: (reportId) => {
        const { marriageReports, marriageCertificates, currentUser } = get()
        if (!currentUser) return null
        const report = marriageReports.find(r => r.id === reportId)
        if (!report || report.status !== 'approved') return null

        const allCount = marriageCertificates.length
        const lastHash = allCount > 0 ? marriageCertificates[allCount - 1].hash : '0'.repeat(64)
        const regionCode = REGION_CODES[report.region as CameroonRegion] ?? 'NAT'
        const regionCount = marriageCertificates.filter(c => c.region === report.region).length

        const certData = {
          certificateNumber: `CMR/${regionCode}/MAR/${new Date().getFullYear()}/${(regionCount + 1).toString().padStart(6, '0')}`,
          reportId,
          spouse1: report.spouse1,
          spouse2: report.spouse2,
          dateOfMarriage: report.dateOfMarriage,
          placeOfMarriage: report.placeOfMarriage,
          typeOfMarriage: report.typeOfMarriage,
          officiantName: report.officiantName,
          officiantTitle: report.officiantTitle,
          witnesses: report.witnesses,
          issuedAt: new Date().toISOString(),
          issuedBy: currentUser.id, issuedByName: currentUser.name,
          region: report.region, chainIndex: allCount,
          status: 'active' as const,
        }
        const newCert: MarriageCertificate = {
          id: `mcert-${Date.now()}`,
          ...certData,
          hash: generateHash(certData, lastHash),
          previousHash: lastHash,
        }
        set(state => ({ marriageCertificates: [...state.marriageCertificates, newCert] }))
        get().updateMarriageReportStatus(reportId, 'registered', 'Marriage certificate issued and hash locked.')
        get().addAudit({
          userId: currentUser.id, userName: currentUser.name, userRole: currentUser.role,
          action: 'MARRIAGE_CERTIFICATE_ISSUED', entityType: 'certificate', entityId: newCert.id,
          details: `Marriage certificate ${newCert.certificateNumber} issued for ${newCert.spouse1.firstName} ${newCert.spouse1.lastName} & ${newCert.spouse2.firstName} ${newCert.spouse2.lastName}.`,
          region: newCert.region,
        })
        return newCert
      },

      addAudit: (entry) => {
        const newEntry: AuditEntry = {
          ...entry,
          id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
        }
        set(state => ({ auditLog: [newEntry, ...state.auditLog] }))
      },

      addNotification: (n) => {
        const newNotif: AppNotification = {
          ...n,
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          read: false,
        }
        set(state => ({ notifications: [newNotif, ...state.notifications] }))
      },

      markNotificationRead: (id) => {
        set(state => ({
          notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n),
        }))
      },

      markAllRead: (targetUserId, targetRole) => {
        set(state => ({
          notifications: state.notifications.map(n => {
            if (n.targetUserId === targetUserId || n.targetRole === targetRole) return { ...n, read: true }
            return n
          }),
        }))
      },

      getMyNotifications: (userId, role, region) => {
        const all = get().notifications
        return all.filter(n => {
          if (n.targetUserId) return n.targetUserId === userId
          if (n.targetRole && n.targetRole !== role) return false
          if (n.targetRegion && region && n.targetRegion !== 'National' && n.targetRegion !== region) return false
          return true
        }).sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      },
    }),
    { name: 'bunec-registry-v3' },
  ),
)
