import { Scale, Plus, ChevronRight, Clock, CheckCircle } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader, StatCard } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { NotificationPanel, AlertBanner } from '../../components/NotificationPanel'
import { formatDate, formatDateTime } from '../../utils/format'

export function JudgeDashboard() {
  const { currentUser, courtOrders, certificates, navigate } = useStore()

  const myOrders = courtOrders.filter(o => o.judgeId === currentUser?.id)
  const pending = myOrders.filter(o => o.status === 'pending').length
  const applied = myOrders.filter(o => o.status === 'applied').length

  const sorted = [...myOrders].sort((a, b) => b.issuedDate.localeCompare(a.issuedDate))

  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title={`Magistrat — ${currentUser?.name}`}
          subtitle={`${currentUser?.court ?? ''} · ${currentUser?.region} Region`}
          actions={
            <Button onClick={() => navigate('issue-court-order')}>
              <Plus size={16} /> Issue Court Order
            </Button>
          }
        />

        {/* Urgent alert banners */}
        <AlertBanner />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left column: stats + orders */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <StatCard label="Awaiting Admin" value={pending} color="yellow" sub="Sent to Super Admin" />
              <StatCard label="Applied" value={applied} color="green" sub="Amendments executed" />
              <StatCard label="Total Orders" value={myOrders.length} color="blue" sub="All court orders" />
            </div>

            {/* Info callout when there are pending orders */}
            {pending > 0 && (
              <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                <Clock size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">
                    {pending} court order{pending > 1 ? 's' : ''} awaiting Super Administrator review
                  </p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Your order{pending > 1 ? 's have' : ' has'} been transmitted to the Super Administrator, who is the only authority that can apply amendments to the immutable hash chain. You will be notified once applied.
                  </p>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-5 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Court Orders / Ordonnances Judiciaires</h2>
              </div>

              {sorted.length === 0 ? (
                <div className="p-10 text-center text-gray-400">
                  <Scale size={36} className="mx-auto mb-3 opacity-30" />
                  <p>No court orders issued yet.</p>
                  <Button className="mt-4" onClick={() => navigate('issue-court-order')}>Issue First Order</Button>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {sorted.map(order => {
                    const cert = certificates.find(c => c.id === order.certificateId)
                    return (
                      <div key={order.id} className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                              <Scale size={18} className="text-cm-red" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-gray-900">{order.orderNumber}</p>
                                <Badge variant={order.status === 'applied' ? 'green' : order.status === 'pending' ? 'yellow' : 'gray'}>
                                  {order.status === 'applied' ? 'Applied' : order.status === 'pending' ? 'Awaiting Admin' : 'Expired'}
                                </Badge>
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5">Case: {order.caseNumber}</p>
                              <p className="text-xs text-gray-500">Certificate: {order.certificateNumber}</p>
                              <p className="text-xs text-gray-400">{order.authorizedChanges.length} field(s) authorized for change</p>
                              <p className="text-xs text-gray-400">Issued: {formatDate(order.issuedDate)}</p>
                              {order.status === 'pending' && (
                                <div className="flex items-center gap-1.5 mt-1.5">
                                  <Clock size={11} className="text-amber-500" />
                                  <p className="text-xs text-amber-600 font-medium">Transmitted to Super Administrator — awaiting application</p>
                                </div>
                              )}
                              {order.status === 'applied' && (
                                <div className="flex items-center gap-1.5 mt-1.5">
                                  <CheckCircle size={11} className="text-cm-green" />
                                  <p className="text-xs text-cm-green font-medium">Applied {formatDateTime(order.appliedAt)} by {order.appliedByName}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2">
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

                        {/* Changes preview */}
                        <div className="ml-[52px] flex flex-wrap gap-2 mt-3">
                          {order.authorizedChanges.map(ch => (
                            <div key={ch.field} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs">
                              <span className="text-gray-500">{ch.fieldLabel}: </span>
                              <span className="line-through text-red-500">"{ch.currentValue}"</span>
                              <span> → </span>
                              <span className="font-semibold text-cm-green">"{ch.newValue}"</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Protocol note */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
              <h3 className="font-semibold text-amber-900 mb-2 text-sm">Court Order Protocol / Protocole Judiciaire</h3>
              <ul className="text-xs text-amber-800 space-y-1 list-disc list-inside">
                <li>Birth certificates are immutable once issued — only a court order can authorize changes</li>
                <li>You issue the court order; the Super Administrator is the sole authority to apply it</li>
                <li>Each amendment is appended to the hash chain alongside the original data</li>
                <li>All court orders are logged permanently in the national audit trail</li>
                <li>The original data is never deleted — only an authorized correction is appended</li>
              </ul>
            </div>
          </div>

          {/* Right column: notifications */}
          <div className="space-y-6">
            <NotificationPanel maxItems={8} showTitle />
          </div>
        </div>
      </div>
    </Layout>
  )
}
