import { Globe, BookOpen, ChevronRight, Gavel, Scale, CheckCircle, Shield, Server } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader, StatCard } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { NotificationPanel, AlertBanner } from '../../components/NotificationPanel'
import { formatDate, formatDateTime } from '../../utils/format'
import { REGIONS, REGION_CODES } from '../../data/cameroon'
import type { CameroonRegion } from '../../types'

export function SuperAdminDashboard() {
  const { reports, certificates, courtOrders, auditLog, navigate, deathCertificates, marriageCertificates, countryTenants } = useStore()

  const totalCerts = certificates.length

  const pendingReports = reports.filter(r => r.status === 'pending' || r.status === 'under_review').length
  const pendingOrders = courtOrders.filter(o => o.status === 'pending')
  const liveCountries = countryTenants.filter(t => t.status === 'live' || t.status === 'trial').length

  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title="National Overview / Vue Nationale"
          subtitle="BUNEC — Bureau National de l'État Civil du Cameroun — All 10 Regions"
          actions={
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate('platform-dashboard')}>
                <Server size={16} /> Platform
              </Button>
              <Button variant="outline" onClick={() => navigate('audit-trail')}>
                <BookOpen size={16} /> Audit Trail
              </Button>
            </div>
          }
        />

        {/* Urgent alert banners */}
        <AlertBanner />

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
          <StatCard label="Birth Certs" value={totalCerts} color="green" sub="All regions" />
          <StatCard label="Death Certs" value={deathCertificates.length} color="gray" sub="All regions" />
          <StatCard label="Marriage Certs" value={marriageCertificates.length} color="purple" sub="All regions" />
          <StatCard label="Pending Reports" value={pendingReports} color="yellow" sub="Needs attention" />
          <StatCard label="Pending Court Orders" value={pendingOrders.length} color="red" sub={pendingOrders.length > 0 ? 'Action required' : 'All applied'} />
          <StatCard label="Countries on Platform" value={liveCountries} color="blue" sub="Live & trial" />
        </div>

        {/* Platform banner */}
        <div className="bg-gradient-to-r from-gray-900 to-gov-900 rounded-xl p-4 mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe size={20} className="text-cm-green" />
            <div>
              <p className="text-white font-semibold text-sm">CivilChain Platform — {liveCountries} countries active</p>
              <p className="text-white/50 text-xs">Cameroon (live) · Senegal (trial) · Côte d'Ivoire (onboarding) · DRC + Gabon (pipeline)</p>
            </div>
          </div>
          <Button size="sm" variant="outline" className="!border-white/20 !text-white hover:!bg-white/10" onClick={() => navigate('platform-dashboard')}>
            Platform Dashboard →
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left 2/3: pending court orders + regional table */}
          <div className="lg:col-span-2 space-y-6">

            {/* ── PENDING COURT ORDERS (super admin exclusive) ── */}
            {pendingOrders.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border-2 border-cm-red/20 overflow-hidden">
                <div className="bg-gradient-to-r from-red-50 to-amber-50 p-5 border-b border-red-100 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-cm-red/10 flex items-center justify-center">
                    <Gavel size={16} className="text-cm-red" />
                  </div>
                  <div className="flex-1">
                    <h2 className="font-bold text-gray-900 text-sm">Pending Court Orders — Action Required</h2>
                    <p className="text-xs text-gray-500">Only you can apply these judicial amendments to the certificate chain</p>
                  </div>
                  <Shield size={18} className="text-cm-red" />
                </div>
                <div className="divide-y divide-gray-100">
                  {pendingOrders.map(order => {
                    const cert = certificates.find(c => c.id === order.certificateId)
                    return (
                      <div key={order.id} className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-50 border border-red-100 flex items-center justify-center">
                              <Scale size={18} className="text-cm-red" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-semibold text-gray-900 text-sm">{order.orderNumber}</p>
                                <Badge variant="yellow">Awaiting Application</Badge>
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5">Judge: <span className="font-medium">{order.judgeName}</span></p>
                              <p className="text-xs text-gray-500">Case: {order.caseNumber} · {order.court}</p>
                              <p className="text-xs text-gray-500">Certificate: <span className="font-mono font-medium">{order.certificateNumber}</span></p>
                              <p className="text-xs text-gray-400">Issued: {formatDate(order.issuedDate)}</p>
                              <p className="text-xs text-gray-500 mt-1 leading-relaxed max-w-xs">{order.reason}</p>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 shrink-0">
                            <div className="flex flex-col gap-2">
                              <Button
                                size="sm"
                                onClick={() => navigate('review-court-order', { courtOrderId: order.id })}
                              >
                                <Gavel size={14} /> Review & Apply
                              </Button>
                              {cert && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => navigate('certificate-view', { certificateId: cert.id })}
                                >
                                  View Certificate <ChevronRight size={14} />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Authorized changes */}
                        <div className="ml-[52px] flex flex-wrap gap-2 mt-3">
                          {order.authorizedChanges.map(ch => (
                            <div key={ch.field} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs">
                              <span className="text-gray-500">{ch.fieldLabel}: </span>
                              <span className="line-through text-red-500">"{ch.currentValue}"</span>
                              <span className="text-gray-400"> → </span>
                              <span className="font-semibold text-cm-green">"{ch.newValue}"</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Applied court orders summary */}
            {courtOrders.filter(o => o.status === 'applied').length > 0 && pendingOrders.length === 0 && (
              <div className="flex items-center gap-3 bg-green-50 border border-cm-green/20 rounded-xl px-4 py-3">
                <CheckCircle size={18} className="text-cm-green" />
                <p className="text-sm text-cm-green font-medium">All court orders have been processed. No pending amendments.</p>
              </div>
            )}

            {/* Regional breakdown */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-5 border-b border-gray-100 flex items-center gap-2">
                <Globe size={18} className="text-gov-700" />
                <h2 className="font-semibold text-gray-900">Regional Breakdown / Répartition régionale</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="text-left p-4 text-gray-500 font-medium">Region</th>
                      <th className="text-center p-4 text-gray-500 font-medium">Code</th>
                      <th className="text-center p-4 text-gray-500 font-medium">Certificates</th>
                      <th className="text-center p-4 text-gray-500 font-medium">Pending</th>
                      <th className="text-center p-4 text-gray-500 font-medium">Orders</th>
                      <th className="text-center p-4 text-gray-500 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {REGIONS.map(region => {
                      const regionCerts = certificates.filter(c => c.region === region).length
                      const regionPending = reports.filter(r =>
                        r.reporter.region === region && (r.status === 'pending' || r.status === 'under_review')
                      ).length
                      const regionOrders = courtOrders.filter(o => {
                        const cert = certificates.find(c => c.id === o.certificateId)
                        return cert?.region === region
                      }).length
                      return (
                        <tr key={region} className="hover:bg-gray-50 transition-colors">
                          <td className="p-4 font-medium text-gray-900">{region}</td>
                          <td className="p-4 text-center">
                            <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{REGION_CODES[region as CameroonRegion]}</span>
                          </td>
                          <td className="p-4 text-center font-bold text-cm-green">{regionCerts}</td>
                          <td className="p-4 text-center">
                            {regionPending > 0
                              ? <span className="font-bold text-amber-600">{regionPending}</span>
                              : <span className="text-gray-400">0</span>
                            }
                          </td>
                          <td className="p-4 text-center">
                            {regionOrders > 0
                              ? <span className="text-blue-600">{regionOrders}</span>
                              : <span className="text-gray-400">0</span>
                            }
                          </td>
                          <td className="p-4 text-center">
                            {regionPending > 0
                              ? <Badge variant="yellow">Needs attention</Badge>
                              : <Badge variant="green">Operational</Badge>
                            }
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent audit */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen size={18} className="text-gov-700" />
                  <h2 className="font-semibold text-gray-900">Recent Audit Activity</h2>
                </div>
                <Button size="sm" variant="ghost" onClick={() => navigate('audit-trail')}>
                  View all <ChevronRight size={14} />
                </Button>
              </div>
              <div className="divide-y divide-gray-100">
                {auditLog.slice(0, 6).map(entry => (
                  <div key={entry.id} className="p-4 flex items-start gap-3">
                    <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                      entry.action.includes('SUBMITTED') ? 'bg-blue-400' :
                      entry.action.includes('ISSUED') || entry.action.includes('APPROVED') ? 'bg-cm-green' :
                      entry.action.includes('REJECTED') ? 'bg-cm-red' :
                      entry.action.includes('COURT') || entry.action.includes('AMENDMENT') ? 'bg-amber-400' :
                      'bg-gray-400'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{entry.action}</span>
                        <span className="text-xs text-gray-500">{entry.region}</span>
                      </div>
                      <p className="text-sm text-gray-700 mt-0.5 truncate">{entry.details}</p>
                      <p className="text-xs text-gray-400">{entry.userName} · {formatDateTime(entry.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 1/3: notifications */}
          <div>
            <NotificationPanel maxItems={10} showTitle />
          </div>
        </div>
      </div>
    </Layout>
  )
}
