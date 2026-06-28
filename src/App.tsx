import { Toaster } from 'react-hot-toast'
import { useStore } from './store/useStore'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Register } from './pages/auth/Register'
import { DoctorDashboard } from './pages/doctor/DoctorDashboard'
import { SubmitBirthReport } from './pages/doctor/SubmitBirthReport'
import { SubmitDeathReport } from './pages/doctor/SubmitDeathReport'
import { SubmitMarriageReport } from './pages/doctor/SubmitMarriageReport'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { ReviewReport } from './pages/admin/ReviewReport'
import { CertificateView } from './pages/admin/CertificateView'
import { ReviewDeathReport } from './pages/admin/ReviewDeathReport'
import { ReviewMarriageReport } from './pages/admin/ReviewMarriageReport'
import { DeathCertificateView } from './pages/certificates/DeathCertificateView'
import { MarriageCertificateView } from './pages/certificates/MarriageCertificateView'
import { JudgeDashboard } from './pages/judge/JudgeDashboard'
import { IssueCourtOrder } from './pages/judge/IssueCourtOrder'
import { VerifyCertificate } from './pages/public/VerifyCertificate'
import { ParentPortal } from './pages/public/ParentPortal'
import { SuperAdminDashboard } from './pages/superadmin/SuperAdminDashboard'
import { ReviewCourtOrder } from './pages/superadmin/ReviewCourtOrder'
import { UserManagement } from './pages/superadmin/UserManagement'
import { AuditTrail } from './pages/AuditTrail'
import { Analytics } from './pages/analytics/Analytics'
import { PlatformLanding } from './pages/platform/PlatformLanding'
import { PlatformDashboard } from './pages/platform/PlatformDashboard'
import { ChatBot } from './components/ChatBot'

export default function App() {
  const { currentView, currentUser } = useStore()

  const renderView = () => {
    // Platform views (always public)
    if (currentView === 'platform-landing')   return <PlatformLanding />

    // Public views
    if (currentView === 'landing')            return <Landing />
    if (currentView === 'login')              return <Login />
    if (currentView === 'register')           return <Register />
    if (currentView === 'verify-certificate') return <VerifyCertificate />
    if (currentView === 'public-certificate') return <CertificateView />
    if (currentView === 'parent-portal')      return <ParentPortal />

    // Auth guard
    if (!currentUser) return <Login />

    // Platform dashboard (super admin)
    if (currentView === 'platform-dashboard') return <PlatformDashboard />

    // Doctor / Hospital
    if (currentView === 'doctor-dashboard')      return <DoctorDashboard />
    if (currentView === 'submit-report')         return <SubmitBirthReport />
    if (currentView === 'submit-death-report')   return <SubmitDeathReport />
    if (currentView === 'submit-marriage-report') return <SubmitMarriageReport />

    // Admin
    if (currentView === 'admin-dashboard')       return <AdminDashboard />
    if (currentView === 'review-report')         return <ReviewReport />
    if (currentView === 'certificate-view')      return <CertificateView />
    if (currentView === 'review-death-report')   return <ReviewDeathReport />
    if (currentView === 'review-marriage-report') return <ReviewMarriageReport />
    if (currentView === 'death-certificate-view')    return <DeathCertificateView />
    if (currentView === 'marriage-certificate-view') return <MarriageCertificateView />
    if (currentView === 'analytics')             return <Analytics />
    if (currentView === 'audit-trail')           return <AuditTrail />

    // Judge
    if (currentView === 'judge-dashboard')   return <JudgeDashboard />
    if (currentView === 'issue-court-order') return <IssueCourtOrder />

    // Super Admin
    if (currentView === 'super-admin-dashboard') return <SuperAdminDashboard />
    if (currentView === 'review-court-order')    return <ReviewCourtOrder />
    if (currentView === 'user-management')       return <UserManagement />

    return <Landing />
  }

  return (
    <>
      {renderView()}
      <ChatBot />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { borderRadius: '10px', fontSize: '14px' },
          success: { iconTheme: { primary: '#007A33', secondary: 'white' } },
          error:   { iconTheme: { primary: '#CE1126', secondary: 'white' } },
        }}
      />
    </>
  )
}
