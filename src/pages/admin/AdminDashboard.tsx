import { Search, CheckCircle, ChevronRight, Cross, Heart } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader, StatCard } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { NotificationPanel, AlertBanner } from '../../components/NotificationPanel'
import { formatDateTime } from '../../utils/format'

export function AdminDashboard() {
  const { currentUser, reports, certificates, deathReports, deathCertificates, marriageReports, marriageCertificates, navigate } = useStore()

  const regionReports = currentUser?.region
    ? reports.filter(r => r.reporter.region === currentUser.region)
    : reports

  const pending = regionReports.filter(r => r.status === 'pending').length
  const underReview = regionReports.filter(r => r.status === 'under_review').length
  const registered = regionReports.filter(r => r.status === 'registered').length
  const rejected = regionReports.filter(r => r.status === 'rejected').length

  const regionDeathReports = currentUser?.region
    ? deathReports.filter(r => r.region === currentUser.region)
    : deathReports
  const pendingDeaths = regionDeathReports.filter(r => r.status === 'pending' || r.status === 'under_review').length

  const regionMarriageReports = currentUser?.region
    ? marriageReports.filter(r => r.region === currentUser.region)
    : marriageReports
  const pendingMarriages = regionMarriageReports.filter(r => r.status === 'pending' || r.status === 'under_review').length

  const regionCerts = currentUser?.region
    ? certificates.filter(c => c.region === currentUser.region)
    : certificates

  const regionDeathCerts = currentUser?.region
    ? deathCertificates.filter(c => c.region === currentUser.region)
    : deathCertificates

  const regionMarriageCerts = currentUser?.region
    ? marriageCertificates.filter(c => c.region === currentUser.region)
    : marriageCertificates

  const pendingList = regionReports
    .filter(r => r.status === 'pending' || r.status === 'under_review')
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))

  const recentCerts = [...regionCerts]
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))
    .slice(0, 5)

  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title={`Admin — ${currentUser?.region} Region`}
          subtitle={`Officier d'État Civil / Civil Registry Officer · ${currentUser?.name}`}
          actions={
            <div className="flex gap-2">
              <Button onClick={() => navigate('submit-marriage-report')}>
                <Heart size={16} /> Register Marriage
              </Button>
              <Button variant="outline" onClick={() => navigate('verify-certificate')}>
                <Search size={16} /> Verify Certificate
              </Button>
            </div>
          }
        />

        <AlertBanner />

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
          <StatCard label="Pending Review" value={pending} color="yellow" sub="Birth reports" />
          <StatCard label="Under Review" value={underReview} color="blue" sub="In progress" />
          <StatCard label="Registered" value={registered} color="green" sub="Birth certs" />
          <StatCard label="Rejected" value={rejected} color="red" sub="This region" />
          <StatCard label="Death Reports" value={pendingDeaths} color="gray" sub={`${regionDeathCerts.length} certs issued`} />
          <StatCard label="Marriage Reports" value={pendingMarriages} color="purple" sub={`${regionMarriageCerts.length} certs issued`} />
        </div>

        {/* Quick links for new modules */}
        {(pendingDeaths > 0 || pendingMarriages > 0) && (
          <div className="flex gap-3 mb-4">
            {pendingDeaths > 0 && (
              <button onClick={() => navigate('review-death-report')} className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100 transition">
                <Cross size={14} /> {pendingDeaths} pending death report{pendingDeaths > 1 ? 's' : ''}
              </button>
            )}
            {pendingMarriages > 0 && (
              <button onClick={() => navigate('review-marriage-report')} className="flex items-center gap-2 px-4 py-2 bg-pink-50 border border-pink-100 rounded-lg text-xs font-semibold text-pink-700 hover:bg-pink-100 transition">
                <Heart size={14} /> {pendingMarriages} pending marriage report{pendingMarriages > 1 ? 's' : ''}
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2/3: pending reports + recent certs */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pending reports */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Pending & Under Review / En attente</h2>
                <span className="text-sm text-gray-500">{pendingList.length} report(s)</span>
              </div>
              {pendingList.length === 0 ? (
                <div className="p-10 text-center text-gray-400">
                  <CheckCircle size={36} className="mx-auto mb-3 opacity-30 text-cm-green" />
                  <p>All reports reviewed. No pending items.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {pendingList.map(report => {
                    const allVerified = report.verificationStatus.motherVerified &&
                      report.verificationStatus.reporterVerified &&
                      (report.father === null || report.verificationStatus.fatherVerified)
                    return (
                      <div key={report.id} className="p-5 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
                              {report.child.gender === 'male' ? '👦' : '👧'}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {report.child.firstName} {report.child.lastName}
                              </p>
                              <p className="text-xs text-gray-500">{report.reportNumber}</p>
                              <p className="text-xs text-gray-400">
                                Submitted by {report.reporter.name} · {formatDateTime(report.submittedAt)}
                              </p>
                              <div className="flex items-center gap-2 mt-1.5">
                                <StatusBadge status={report.status} />
                                {allVerified && <span className="text-xs text-cm-green font-medium">✓ All verified</span>}
                              </div>
                            </div>
                          </div>
                          <Button size="sm" onClick={() => navigate('review-report', { reportId: report.id })}>
                            Review <ChevronRight size={14} />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Recent certificates */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-5 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900 text-sm">Recent Certificates / Actes récents</h2>
              </div>
              {recentCerts.length === 0 ? (
                <p className="p-5 text-sm text-gray-400">No certificates issued yet.</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {recentCerts.map(cert => (
                    <button
                      key={cert.id}
                      onClick={() => navigate('certificate-view', { certificateId: cert.id })}
                      className="w-full text-left p-4 hover:bg-gray-50 transition-colors"
                    >
                      <p className="font-medium text-sm text-gov-700">{cert.certificateNumber}</p>
                      <p className="text-xs text-gray-700">{cert.child.firstName} {cert.child.lastName}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(cert.issuedAt)}</p>
                      {cert.amendments.length > 0 && (
                        <p className="text-xs text-blue-500 mt-1">Amended ({cert.amendments.length}x)</p>
                      )}
                    </button>
                  ))}
                </div>
              )}
              <div className="p-4 border-t">
                <button
                  onClick={() => navigate('audit-trail')}
                  className="text-xs text-gov-700 hover:underline flex items-center gap-1"
                >
                  View audit trail <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>

          {/* Right 1/3: notifications */}
          <div>
            <NotificationPanel maxItems={8} showTitle />
          </div>
        </div>
      </div>
    </Layout>
  )
}
