import { FilePlus, Clock, CheckCircle, XCircle, FileText, ChevronRight, Cross } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader, StatCard } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { NotificationPanel, AlertBanner } from '../../components/NotificationPanel'
import { formatDateTime } from '../../utils/format'

export function DoctorDashboard() {
  const { currentUser, reports, deathReports, navigate } = useStore()

  const myReports = reports.filter(r => r.submittedByUserId === currentUser?.id)
  const myDeathReports = deathReports.filter(r => r.submittedByUserId === currentUser?.id)
  const pending = myReports.filter(r => r.status === 'pending').length
  const underReview = myReports.filter(r => r.status === 'under_review').length
  const approved = myReports.filter(r => r.status === 'approved' || r.status === 'registered').length
  const rejected = myReports.filter(r => r.status === 'rejected').length

  const sorted = [...myReports].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))

  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title={`Bienvenue, ${currentUser?.name}`}
          subtitle={`${currentUser?.institutionName ?? ''} · ${currentUser?.region} Region`}
          actions={
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate('submit-death-report')}>
                <Cross size={16} /> Death Report
              </Button>
              <Button onClick={() => navigate('submit-report')} size="lg">
                <FilePlus size={18} /> New Birth Report
              </Button>
            </div>
          }
        />

        <AlertBanner />

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <StatCard label="Pending Review" value={pending} color="yellow" />
          <StatCard label="Under Review" value={underReview} color="blue" />
          <StatCard label="Approved / Registered" value={approved} color="green" />
          <StatCard label="Rejected" value={rejected} color="red" />
          <StatCard label="Death Reports" value={myDeathReports.length} color="gray" sub="Submitted" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: submissions list */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-5 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">My Submissions / Mes Soumissions</h2>
              </div>
              {sorted.length === 0 ? (
                <div className="p-12 text-center text-gray-400">
                  <FileText size={40} className="mx-auto mb-3 opacity-30" />
                  <p>No reports submitted yet.</p>
                  <Button className="mt-4" onClick={() => navigate('submit-report')}>Submit First Report</Button>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {sorted.map(report => (
                    <div key={report.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-gov-50 flex items-center justify-center text-gov-700">
                          {report.child.gender === 'male' ? '👦' : '👧'}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {report.child.firstName} {report.child.lastName}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {report.reportNumber} · Born {report.child.dateOfBirth} · {report.child.region}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            Submitted {formatDateTime(report.submittedAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={report.status} />
                        {report.status === 'rejected' && (
                          <span title={report.rejectionReason}>
                            <XCircle size={16} className="text-cm-red" />
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Workflow reminder */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
              <h3 className="font-semibold text-blue-900 mb-2 text-sm">Submission Workflow</h3>
              <div className="flex items-center gap-2 text-sm text-blue-700 flex-wrap">
                <span className="flex items-center gap-1"><FilePlus size={14} /> Submit Report</span>
                <ChevronRight size={14} />
                <span className="flex items-center gap-1"><Clock size={14} /> Admin Review</span>
                <ChevronRight size={14} />
                <span className="flex items-center gap-1"><CheckCircle size={14} /> Certificate Issued</span>
              </div>
              <p className="text-xs text-blue-500 mt-2">
                Once registered, the certificate is cryptographically hashed and immutable. Any future amendment requires a court order from a judge.
              </p>
            </div>
          </div>

          {/* Right: notifications */}
          <div>
            <NotificationPanel maxItems={8} showTitle />
          </div>
        </div>
      </div>
    </Layout>
  )
}
