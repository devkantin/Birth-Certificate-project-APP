import { useState } from 'react'
import { ArrowLeft, Gavel, Scale, Search, CheckCircle, XCircle, AlertTriangle, FileText, Shield, Hash, Clock, ChevronRight } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { formatDate, formatDateTime } from '../../utils/format'
import { shortHash } from '../../utils/hash'

export function ReviewCourtOrder() {
  const { selectedCourtOrderId, courtOrders, certificates, reports, navigate, applyCourtOrderToChain, rejectCourtOrder } = useStore()

  const order = courtOrders.find(o => o.id === selectedCourtOrderId)
  const cert = order ? certificates.find(c => c.id === order.certificateId) : null
  const linkedReport = cert ? reports.find(r => r.id === cert.reportId) : null

  // Report number cross-verification
  const [reportSearch, setReportSearch] = useState('')
  const [reportVerified, setReportVerified] = useState<boolean | null>(null)
  const [reportSearchResult, setReportSearchResult] = useState<string | null>(null)

  // Confirmation states
  const [mode, setMode] = useState<'idle' | 'confirm-apply' | 'confirm-reject'>('idle')
  const [rejectReason, setRejectReason] = useState('')
  const [applying, setApplying] = useState(false)
  const [done, setDone] = useState<{ ok: boolean; type: 'applied' | 'rejected'; message: string } | null>(null)

  if (!order) {
    // List view — show all court orders for selection
    const allOrders = courtOrders.slice().sort((a, b) => b.issuedDate.localeCompare(a.issuedDate))
    return (
      <Layout>
        <div className="p-8">
          <PageHeader
            title="Court Orders / Ordonnances Judiciaires"
            subtitle="Review and apply judicial amendments to the certificate chain"
            actions={
              <Button variant="outline" onClick={() => navigate('super-admin-dashboard')}>
                <ArrowLeft size={15} /> Dashboard
              </Button>
            }
          />
          {allOrders.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-10 text-center text-gray-400">
              <Scale size={40} className="mx-auto mb-3 opacity-30" />
              <p>No court orders in the system yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-100">
              {allOrders.map(o => {
                const c = certificates.find(cert => cert.id === o.certificateId)
                return (
                  <button
                    key={o.id}
                    onClick={() => navigate('review-court-order', { courtOrderId: o.id })}
                    className="w-full text-left p-5 hover:bg-gray-50 transition-colors flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        o.status === 'pending' ? 'bg-red-50' : o.status === 'applied' ? 'bg-green-50' : 'bg-gray-100'
                      }`}>
                        <Gavel size={16} className={o.status === 'pending' ? 'text-cm-red' : o.status === 'applied' ? 'text-cm-green' : 'text-gray-400'} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900 text-sm">{o.orderNumber}</p>
                          <Badge variant={o.status === 'pending' ? 'yellow' : o.status === 'applied' ? 'green' : 'gray'}>
                            {o.status === 'pending' ? 'Pending' : o.status === 'applied' ? 'Applied' : 'Expired'}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500">Judge: {o.judgeName} · {o.court}</p>
                        <p className="text-xs text-gray-500">Certificate: {o.certificateNumber}</p>
                        <p className="text-xs text-gray-400">Issued: {formatDate(o.issuedDate)}</p>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-400 mt-1 shrink-0" />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </Layout>
    )
  }

  const handleVerifyReport = () => {
    const trimmed = reportSearch.trim().toUpperCase()
    if (!trimmed) return
    const found = reports.find(r => r.reportNumber.toUpperCase() === trimmed)
    if (!found) {
      setReportVerified(false)
      setReportSearchResult(`No report found with number "${trimmed}"`)
      return
    }
    // Check if it matches this court order's certificate
    if (cert && found.id === cert.reportId) {
      setReportVerified(true)
      setReportSearchResult(`✓ Verified — ${found.child.firstName} ${found.child.lastName} · Born ${found.child.dateOfBirth} · ${found.reporter.region}`)
    } else {
      setReportVerified(false)
      setReportSearchResult(`Report found but it does not match certificate ${order.certificateNumber}. Please verify the report number.`)
    }
  }

  const handleApply = async () => {
    setApplying(true)
    await new Promise(r => setTimeout(r, 800))
    const result = applyCourtOrderToChain(order.id)
    setApplying(false)
    setMode('idle')
    if (result.ok) {
      setDone({ ok: true, type: 'applied', message: `Court order ${order.orderNumber} has been successfully applied. The certificate hash chain has been updated and all parties have been notified.` })
    } else {
      setDone({ ok: false, type: 'applied', message: result.reason ?? 'Unknown error.' })
    }
  }

  const handleReject = () => {
    if (!rejectReason.trim()) return
    rejectCourtOrder(order.id, rejectReason.trim())
    setMode('idle')
    setDone({ ok: true, type: 'rejected', message: `Court order ${order.orderNumber} has been rejected. The judge has been notified.` })
  }

  return (
    <Layout>
      <div className="p-8 max-w-5xl">
        <PageHeader
          title="Review Court Order / Révision d'Ordonnance"
          subtitle={`${order.orderNumber} · ${order.court}`}
          actions={
            <Button variant="outline" onClick={() => navigate('super-admin-dashboard')}>
              <ArrowLeft size={15} /> Back to Dashboard
            </Button>
          }
        />

        {/* Done state */}
        {done && (
          <div className={`mb-6 flex items-start gap-4 p-5 rounded-xl border-2 ${done.ok ? 'bg-green-50 border-cm-green/30' : 'bg-red-50 border-cm-red/30'}`}>
            {done.ok ? <CheckCircle size={24} className="text-cm-green shrink-0 mt-0.5" /> : <AlertTriangle size={24} className="text-cm-red shrink-0 mt-0.5" />}
            <div className="flex-1">
              <p className={`font-semibold text-sm ${done.ok ? 'text-cm-green' : 'text-cm-red'}`}>
                {done.type === 'applied' ? 'Amendment Applied Successfully' : 'Court Order Rejected'}
              </p>
              <p className="text-sm text-gray-600 mt-1">{done.message}</p>
              {done.ok && done.type === 'applied' && cert && (
                <Button size="sm" className="mt-3" onClick={() => navigate('certificate-view', { certificateId: cert.id })}>
                  View Updated Certificate
                </Button>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Court order details */}
          <div className="lg:col-span-3 space-y-5">

            {/* Court order metadata */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-red-50 to-amber-50 px-6 py-4 border-b border-red-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cm-red/10 flex items-center justify-center">
                  <Gavel size={18} className="text-cm-red" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900 text-sm">{order.orderNumber}</h2>
                  <p className="text-xs text-gray-500">Case: {order.caseNumber}</p>
                </div>
                <div className="ml-auto">
                  <Badge variant={order.status === 'pending' ? 'yellow' : order.status === 'applied' ? 'green' : 'gray'}>
                    {order.status === 'pending' ? 'Awaiting Your Action' : order.status === 'applied' ? 'Applied' : 'Expired'}
                  </Badge>
                </div>
              </div>
              <div className="p-6 grid grid-cols-2 gap-4 text-sm">
                <Field label="Judge / Magistrat" value={order.judgeName} />
                <Field label="Court / Tribunal" value={order.court} />
                <Field label="Case Number" value={order.caseNumber} mono />
                <Field label="Certificate Targeted" value={order.certificateNumber} mono />
                <Field label="Date Issued" value={formatDate(order.issuedDate)} />
                {order.status === 'applied' && order.appliedAt && (
                  <Field label="Applied At" value={formatDateTime(order.appliedAt)} />
                )}
                <div className="col-span-2">
                  <p className="text-xs font-medium text-gray-500 mb-1">Judicial Reason / Motif judiciaire</p>
                  <p className="text-sm text-gray-800 bg-gray-50 rounded-lg p-3 leading-relaxed">{order.reason}</p>
                </div>
              </div>
            </div>

            {/* Authorized changes */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <FileText size={16} className="text-gov-700" />
                <h3 className="font-semibold text-gray-900 text-sm">Authorized Changes / Modifications autorisées</h3>
                <span className="ml-auto text-xs text-gray-400">{order.authorizedChanges.length} field(s)</span>
              </div>
              <div className="divide-y divide-gray-100">
                {order.authorizedChanges.map((ch, i) => (
                  <div key={i} className="px-6 py-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{ch.fieldLabel}</p>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        <p className="text-[10px] text-red-500 font-medium uppercase mb-0.5">Current (incorrect)</p>
                        <p className="text-sm font-semibold text-red-700">"{ch.currentValue}"</p>
                      </div>
                      <div className="text-gray-400 font-bold">→</div>
                      <div className="flex-1 bg-green-50 border border-cm-green/30 rounded-lg px-3 py-2">
                        <p className="text-[10px] text-cm-green font-medium uppercase mb-0.5">Corrected value</p>
                        <p className="text-sm font-semibold text-cm-green">"{ch.newValue}"</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Certificate summary */}
            {cert && (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                  <Hash size={16} className="text-gov-700" />
                  <h3 className="font-semibold text-gray-900 text-sm">Target Certificate / Acte de naissance</h3>
                </div>
                <div className="p-6 grid grid-cols-2 gap-3 text-sm">
                  <Field label="Certificate Number" value={cert.certificateNumber} mono />
                  <Field label="Status" value={cert.status === 'active' ? 'Active' : `Amended (${cert.amendments.length}x)`} />
                  <Field label="Child" value={`${cert.child.firstName} ${cert.child.lastName}`} bold />
                  <Field label="Date of Birth" value={formatDate(cert.child.dateOfBirth)} />
                  <Field label="Mother" value={`${cert.mother.firstName} ${cert.mother.lastName}`} />
                  <Field label="Region" value={cert.region} />
                  <Field label="Issued At" value={formatDate(cert.issuedAt)} />
                  <Field label="Issued By" value={cert.issuedByName} />
                  <div className="col-span-2">
                    <p className="text-xs font-medium text-gray-500 mb-1">Chain Hash</p>
                    <p className="font-mono text-xs text-gray-600 bg-gray-50 p-2 rounded break-all">{shortHash(cert.hash)}</p>
                  </div>
                </div>
                <div className="px-6 pb-4">
                  <Button size="sm" variant="outline" onClick={() => navigate('certificate-view', { certificateId: cert.id })}>
                    View Full Certificate
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right: verification + action panel */}
          <div className="lg:col-span-2 space-y-5">

            {/* Super Admin authority notice */}
            <div className="flex items-start gap-3 bg-gov-700/5 border border-gov-700/20 rounded-xl px-4 py-4">
              <Shield size={18} className="text-gov-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-gov-700">Exclusive Authority</p>
                <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                  As Super Administrator, you are the only authority that can apply or reject court-ordered amendments to the immutable certificate chain.
                </p>
              </div>
            </div>

            {/* Report number verification */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-1 flex items-center gap-2">
                <Search size={15} className="text-gov-700" /> Verify by Report Number
              </h3>
              <p className="text-xs text-gray-500 mb-3">
                Cross-check this court order against the original birth report number to confirm you have the right record.
              </p>
              {linkedReport && (
                <div className="mb-3 text-xs text-gray-500 bg-gray-50 rounded-lg p-2">
                  Associated report: <span className="font-mono font-semibold text-gov-700">{linkedReport.reportNumber}</span>
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={reportSearch}
                  onChange={e => { setReportSearch(e.target.value); setReportVerified(null); setReportSearchResult(null) }}
                  onKeyDown={e => e.key === 'Enter' && handleVerifyReport()}
                  placeholder="e.g. CMR-RPT-2026-000003"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-gov-500"
                />
                <Button size="sm" onClick={handleVerifyReport} disabled={!reportSearch.trim()}>
                  <Search size={13} />
                </Button>
              </div>
              {reportSearchResult && (
                <div className={`mt-2 flex items-start gap-2 text-xs p-2 rounded-lg ${reportVerified ? 'bg-green-50 text-cm-green' : 'bg-red-50 text-cm-red'}`}>
                  {reportVerified ? <CheckCircle size={13} className="shrink-0 mt-0.5" /> : <XCircle size={13} className="shrink-0 mt-0.5" />}
                  {reportSearchResult}
                </div>
              )}
            </div>

            {/* Pending status display */}
            {order.status === 'pending' && !done && (
              <div className="bg-white rounded-xl border-2 border-amber-200 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Clock size={16} className="text-amber-600" />
                  <h3 className="font-semibold text-gray-900 text-sm">Take Action</h3>
                </div>

                {mode === 'idle' && (
                  <div className="space-y-3">
                    <Button
                      className="w-full justify-center"
                      onClick={() => setMode('confirm-apply')}
                    >
                      <Gavel size={15} /> Apply Amendment to Certificate
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-center !border-cm-red !text-cm-red hover:!bg-red-50"
                      onClick={() => setMode('confirm-reject')}
                    >
                      <XCircle size={15} /> Reject Court Order
                    </Button>
                    <p className="text-[10px] text-gray-400 text-center">Both actions are permanent and logged in the audit trail.</p>
                  </div>
                )}

                {mode === 'confirm-apply' && (
                  <div className="space-y-3">
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-amber-800 mb-1">Confirm Amendment</p>
                          <p className="text-xs text-amber-700">
                            You are about to apply {order.authorizedChanges.length} change(s) to certificate <span className="font-mono font-semibold">{order.certificateNumber}</span>. This action is permanent and will be appended to the immutable hash chain.
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setMode('idle')} className="flex-1 justify-center">Cancel</Button>
                      <Button loading={applying} onClick={handleApply} className="flex-1 justify-center">
                        <CheckCircle size={14} /> Confirm & Apply
                      </Button>
                    </div>
                  </div>
                )}

                {mode === 'confirm-reject' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-gray-700 mb-1 block">Reason for rejection <span className="text-cm-red">*</span></label>
                      <textarea
                        value={rejectReason}
                        onChange={e => setRejectReason(e.target.value)}
                        rows={3}
                        placeholder="State the reason why this court order is being rejected…"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-gov-500 resize-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setMode('idle')} className="flex-1 justify-center">Cancel</Button>
                      <Button
                        disabled={!rejectReason.trim()}
                        onClick={handleReject}
                        className="flex-1 justify-center !bg-cm-red hover:!bg-red-700"
                      >
                        <XCircle size={14} /> Reject Order
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Already applied/expired */}
            {order.status !== 'pending' && !done && (
              <div className={`rounded-xl border p-5 ${order.status === 'applied' ? 'bg-green-50 border-cm-green/20' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-2">
                  {order.status === 'applied' ? (
                    <CheckCircle size={18} className="text-cm-green" />
                  ) : (
                    <XCircle size={18} className="text-gray-400" />
                  )}
                  <p className={`font-semibold text-sm ${order.status === 'applied' ? 'text-cm-green' : 'text-gray-500'}`}>
                    {order.status === 'applied' ? 'Already Applied' : 'Order Expired / Rejected'}
                  </p>
                </div>
                {order.status === 'applied' && (
                  <p className="text-xs text-gray-600">Applied on {formatDateTime(order.appliedAt)} by {order.appliedByName}.</p>
                )}
              </div>
            )}

            {/* Protocol reminder */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-gray-700 mb-2">Protocol Reminder</p>
              <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside leading-relaxed">
                <li>Verify the report number before applying any amendment</li>
                <li>The original certificate data is never deleted</li>
                <li>Amendments are appended to the cryptographic chain</li>
                <li>The judge will be notified once you apply or reject</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

function Field({ label, value, mono, bold }: { label: string; value: string; mono?: boolean; bold?: boolean }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 mb-0.5">{label}</p>
      <p className={`text-sm ${mono ? 'font-mono text-gray-700' : ''} ${bold ? 'font-bold text-gray-900' : 'text-gray-800'}`}>{value}</p>
    </div>
  )
}
