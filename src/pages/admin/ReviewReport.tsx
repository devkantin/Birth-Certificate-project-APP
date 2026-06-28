import { useState } from 'react'
import { ArrowLeft, CheckCircle, XCircle, AlertTriangle, X, Award } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { Textarea } from '../../components/ui/Input'
import { ConfirmModal } from '../../components/ui/Modal'
import { checkDuplicate } from '../../utils/deduplication'
import { formatDate, formatDateTime } from '../../utils/format'

export function ReviewReport() {
  const { selectedReportId, reports, certificates, updateReportStatus, setFieldVerification, setAdminNotes, registerCertificate, navigate } = useStore()
  const report = reports.find(r => r.id === selectedReportId)

  const [showApprove, setShowApprove] = useState(false)
  const [showReject, setShowReject] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [loading, setLoading] = useState(false)

  if (!report) {
    return (
      <Layout>
        <div className="p-8">
          <p className="text-gray-500">Report not found.</p>
          <Button variant="ghost" onClick={() => navigate('admin-dashboard')} className="mt-3"><ArrowLeft size={16} /> Back</Button>
        </div>
      </Layout>
    )
  }

  const dupResult = checkDuplicate(report.child, report.mother, report.father, reports.filter(r => r.id !== report.id), certificates)
  const { verificationStatus: vs } = report
  const fatherNA = report.father === null
  const allVerified = vs.reporterVerified && vs.motherVerified && (fatherNA || vs.fatherVerified)
  const canApprove = allVerified && !dupResult.hasDuplicate && (report.status === 'pending' || report.status === 'under_review')
  const canRegister = report.status === 'approved'

  const handleApprove = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    updateReportStatus(report.id, 'approved', 'All documents verified and approved.')
    toast.success('Report approved! Ready to issue certificate.')
    setShowApprove(false)
    setLoading(false)
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please provide a rejection reason.'); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    updateReportStatus(report.id, 'rejected', '', rejectReason)
    toast.error('Report rejected.')
    setShowReject(false)
    setLoading(false)
    navigate('admin-dashboard')
  }

  const handleRegister = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    const cert = registerCertificate(report.id)
    if (cert) {
      toast.success(`Certificate ${cert.certificateNumber} issued and hash-locked!`)
      navigate('certificate-view', { certificateId: cert.id })
    }
    setLoading(false)
  }

  const VerifyRow = ({ label, checked, field }: { label: string; checked: boolean; field: keyof typeof vs }) => (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-700">{label}</span>
      <div className="flex items-center gap-2">
        {checked
          ? <span className="flex items-center gap-1 text-cm-green text-sm font-medium"><CheckCircle size={16} /> Verified</span>
          : <span className="flex items-center gap-1 text-gray-400 text-sm"><X size={16} /> Not verified</span>
        }
        {(report.status === 'pending' || report.status === 'under_review') && (
          <button
            onClick={() => setFieldVerification(report.id, field, !checked)}
            className={`ml-2 px-2 py-1 rounded text-xs font-medium ${checked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}
          >
            {checked ? 'Unmark' : 'Mark Verified'}
          </button>
        )}
      </div>
    </div>
  )

  return (
    <Layout>
      <div className="p-8 max-w-4xl mx-auto">
        <PageHeader
          title={`Review Report: ${report.reportNumber}`}
          subtitle={`${report.child.firstName} ${report.child.lastName} · Born ${formatDate(report.child.dateOfBirth)}`}
          actions={
            <Button variant="ghost" onClick={() => navigate('admin-dashboard')}>
              <ArrowLeft size={16} /> Dashboard
            </Button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-5">
            {/* Status */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">Status</h3>
                <StatusBadge status={report.status} />
              </div>
              {report.status === 'rejected' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
                  <p className="font-semibold">Rejection Reason:</p>
                  <p>{report.rejectionReason}</p>
                </div>
              )}
              {report.reviewedBy && (
                <p className="text-xs text-gray-400 mt-2">
                  Last reviewed: {formatDateTime(report.reviewedAt)}
                </p>
              )}
            </div>

            {/* Duplicate check */}
            <div className={`rounded-xl p-5 shadow-sm border ${dupResult.hasDuplicate ? 'bg-red-50 border-red-300' : dupResult.matchType === 'partial' ? 'bg-amber-50 border-amber-300' : 'bg-green-50 border-green-300'}`}>
              <div className="flex items-center gap-2 mb-1">
                {dupResult.hasDuplicate ? <AlertTriangle className="text-red-600" size={18} /> : <CheckCircle className="text-cm-green" size={18} />}
                <h3 className="font-semibold text-sm">National Duplicate Check / Vérification nationale</h3>
              </div>
              <p className="text-sm text-gray-700">{dupResult.reason}</p>
            </div>

            {/* Child */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                {report.child.gender === 'male' ? '👦' : '👧'} Child / Enfant
              </h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label="Name / Nom" value={`${report.child.firstName} ${report.child.lastName}`} />
                <Info label="Gender / Sexe" value={report.child.gender === 'male' ? 'Male / Masculin' : 'Female / Féminin'} />
                <Info label="Date of Birth / Date de naissance" value={formatDate(report.child.dateOfBirth)} />
                <Info label="Time / Heure" value={report.child.timeOfBirth} />
                <Info label="Place / Lieu" value={report.child.placeOfBirth} />
                <Info label="Region · District" value={`${report.child.region} · ${report.child.district}`} />
                {report.child.weight && <Info label="Weight / Poids" value={`${report.child.weight}g`} />}
              </div>
            </div>

            {/* Mother */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-3">Mother / Mère</h3>
              <PersonDetails person={report.mother} />
            </div>

            {/* Father */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-3">Father / Père</h3>
              {report.father ? <PersonDetails person={report.father} /> : <p className="text-sm text-gray-400 italic">Unknown / Inconnu</p>}
            </div>

            {/* Witnesses */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-3">Witnesses / Témoins</h3>
              <div className="grid grid-cols-2 gap-4">
                {report.witnesses.map((w, i) => (
                  <div key={i} className="border border-gray-200 rounded-lg p-3 text-sm">
                    <p className="font-semibold">{w.firstName} {w.lastName}</p>
                    <p className="text-gray-500 text-xs">{w.nationalId}</p>
                    <p className="text-gray-500 text-xs">{w.phone}</p>
                    <p className="text-gray-500 text-xs">{w.address}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar actions */}
          <div className="space-y-5">
            {/* Verification checklist */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-3 text-sm">Verification Checklist</h3>
              <VerifyRow label="Reporter license verified" checked={vs.reporterVerified} field="reporterVerified" />
              <VerifyRow label="Mother CNI verified" checked={vs.motherVerified} field="motherVerified" />
              {!fatherNA && <VerifyRow label="Father CNI verified" checked={vs.fatherVerified} field="fatherVerified" />}
              {fatherNA && <p className="text-xs text-gray-400 py-2">Father: N/A (unknown)</p>}
              <div className={`mt-3 p-2 rounded-lg text-xs text-center font-medium ${allVerified ? 'bg-green-100 text-cm-green' : 'bg-amber-100 text-amber-800'}`}>
                {allVerified ? '✓ All verifications complete' : 'Pending verifications…'}
              </div>
            </div>

            {/* Admin notes */}
            {(report.status === 'pending' || report.status === 'under_review') && (
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">Admin Notes</h3>
                <Textarea
                  rows={3}
                  value={report.adminNotes}
                  onChange={e => setAdminNotes(report.id, e.target.value)}
                  placeholder="Internal notes about this review…"
                  className="text-sm"
                />
              </div>
            )}
            {report.adminNotes && (report.status === 'approved' || report.status === 'registered') && (
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">Admin Notes</h3>
                <p className="text-sm text-gray-600">{report.adminNotes}</p>
              </div>
            )}

            {/* Actions */}
            {canApprove && (
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-3">
                <h3 className="font-semibold text-gray-900 text-sm">Actions</h3>
                <Button variant="secondary" className="w-full justify-center" onClick={() => setShowApprove(true)}>
                  <CheckCircle size={16} /> Approve Report
                </Button>
                <Button variant="danger" className="w-full justify-center" onClick={() => setShowReject(true)}>
                  <XCircle size={16} /> Reject Report
                </Button>
              </div>
            )}

            {canRegister && (
              <div className="bg-green-50 border border-green-300 rounded-xl p-5 space-y-3">
                <h3 className="font-semibold text-cm-green text-sm">Ready to Register!</h3>
                <p className="text-xs text-gray-600">Report approved. Issue the official birth certificate now. Record will be cryptographically hashed and immutable.</p>
                <Button variant="secondary" className="w-full justify-center" onClick={handleRegister} loading={loading}>
                  <Award size={16} /> Issue Certificate
                </Button>
              </div>
            )}

            {(report.status === 'rejected') && (
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500">This report was rejected. The reporter may resubmit with corrected information.</p>
              </div>
            )}

            {report.status === 'registered' && (
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500 mb-3">Certificate has been issued.</p>
                <Button variant="outline" className="w-full justify-center" onClick={() => {
                  const cert = certificates.find(c => c.reportId === report.id)
                  if (cert) navigate('certificate-view', { certificateId: cert.id })
                }}>
                  <Award size={16} /> View Certificate
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={showApprove}
        onClose={() => setShowApprove(false)}
        onConfirm={handleApprove}
        title="Approve Report"
        message={`Approve birth report ${report.reportNumber} for ${report.child.firstName} ${report.child.lastName}? This will allow the birth certificate to be issued.`}
        confirmLabel="Approve"
        variant="primary"
        loading={loading}
      />

      <Modal2 open={showReject} onClose={() => setShowReject(false)} title="Reject Report">
        <p className="text-sm text-gray-600 mb-3">Provide a reason for rejection. The reporter will be notified.</p>
        <Textarea
          label="Rejection Reason / Motif du rejet"
          required
          rows={3}
          value={rejectReason}
          onChange={e => setRejectReason(e.target.value)}
        />
        <div className="flex gap-3 justify-end mt-4">
          <Button variant="ghost" onClick={() => setShowReject(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleReject} loading={loading}>Reject Report</Button>
        </div>
      </Modal2>
    </Layout>
  )
}

function Modal2({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
        <h2 className="text-lg font-semibold mb-4">{title}</h2>
        {children}
      </div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  )
}

function PersonDetails({ person }: { person: { firstName: string; lastName: string; nationalId: string; dateOfBirth: string; nationality: string; occupation: string; address: string; region: string; phone: string } }) {
  return (
    <div className="grid grid-cols-2 gap-3 text-sm">
      <Info label="Name / Nom" value={`${person.firstName} ${person.lastName}`} />
      <Info label="CNI" value={person.nationalId} />
      <Info label="Date of Birth" value={formatDate(person.dateOfBirth)} />
      <Info label="Nationality" value={person.nationality} />
      <Info label="Occupation" value={person.occupation} />
      <Info label="Phone" value={person.phone} />
      <Info label="Region" value={person.region} />
      <Info label="Address" value={person.address} />
    </div>
  )
}
