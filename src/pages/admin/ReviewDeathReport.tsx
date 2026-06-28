import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { formatDate, formatDateTime } from '../../utils/format'
import { ChevronLeft, CheckCircle, XCircle, Award, AlertTriangle } from 'lucide-react'

const statusColors: Record<string, string> = {
  pending: 'yellow', under_review: 'blue', approved: 'green',
  rejected: 'red', registered: 'green',
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="text-xs text-gray-400 w-36 shrink-0">{label}</span>
      <span className="text-xs font-medium text-gray-800">{value || '—'}</span>
    </div>
  )
}

export function ReviewDeathReport() {
  const { deathReports, deathCertificates, updateDeathReportStatus, registerDeathCertificate, navigate, selectedDeathReportId } = useStore()
  const [adminNotes, setAdminNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [showReject, setShowReject] = useState(false)
  const [issued, setIssued] = useState<string | null>(null)

  const report = selectedDeathReportId ? deathReports.find(r => r.id === selectedDeathReportId) : null

  if (!report) {
    return (
      <Layout>
        <div className="p-8 max-w-4xl mx-auto">
          <PageHeader title="Death Reports / Déclarations de Décès" subtitle="Select a report to review" />
          <div className="space-y-3">
            {deathReports.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
                <p className="text-gray-400">No death reports submitted yet.</p>
              </div>
            ) : (
              deathReports.map(r => (
                <div key={r.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:border-gray-200 cursor-pointer transition"
                  onClick={() => navigate('review-death-report', { deathReportId: r.id })}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">{r.reportNumber}</p>
                      <p className="text-sm text-gray-600">{r.deceased.firstName} {r.deceased.lastName} — DOD: {formatDate(r.dateOfDeath)}</p>
                      <p className="text-xs text-gray-400">{r.region} · Submitted {formatDateTime(r.submittedAt)}</p>
                    </div>
                    <Badge variant={statusColors[r.status] as 'yellow' | 'blue' | 'green' | 'red' | 'gray'}>{r.status}</Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Layout>
    )
  }

  const existingCert = deathCertificates.find(c => c.reportId === report.id)

  const handleApprove = () => {
    updateDeathReportStatus(report.id, 'approved', adminNotes)
  }
  const handleReject = () => {
    if (!rejectionReason.trim()) return
    updateDeathReportStatus(report.id, 'rejected', adminNotes, rejectionReason)
    setShowReject(false)
  }
  const handleIssue = () => {
    const cert = registerDeathCertificate(report.id)
    if (cert) setIssued(cert.certificateNumber)
  }

  return (
    <Layout>
      <div className="p-8 max-w-3xl mx-auto space-y-5">
        <PageHeader
          title="Death Report Review"
          subtitle={report.reportNumber}
          actions={
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => navigate('review-death-report')}>
                <ChevronLeft size={16} /> All Reports
              </Button>
              <Button variant="ghost" onClick={() => navigate('admin-dashboard')}>Dashboard</Button>
            </div>
          }
        />

        {issued && (
          <div className="flex items-center gap-3 bg-green-50 border border-cm-green/20 rounded-xl p-4">
            <CheckCircle size={20} className="text-cm-green" />
            <div>
              <p className="font-semibold text-cm-green">Death Certificate Issued</p>
              <p className="text-xs text-gray-600">Certificate Number: <span className="font-mono font-bold">{issued}</span></p>
            </div>
          </div>
        )}

        {/* Status + badge */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Report Status</h3>
            <Badge variant={statusColors[report.status] as 'yellow' | 'blue' | 'green' | 'red' | 'gray'}>{report.status}</Badge>
          </div>

          {/* Deceased info */}
          <div className="mb-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Deceased</p>
            <div className="space-y-1">
              <InfoRow label="Full Name" value={`${report.deceased.firstName} ${report.deceased.lastName}`} />
              <InfoRow label="National ID" value={report.deceased.nationalId} />
              <InfoRow label="Date of Birth" value={formatDate(report.deceased.dateOfBirth)} />
              <InfoRow label="Gender" value={report.deceased.gender} />
              <InfoRow label="Marital Status" value={report.deceased.maritalStatus} />
              <InfoRow label="Nationality" value={report.deceased.nationality} />
              <InfoRow label="Occupation" value={report.deceased.occupation} />
              <InfoRow label="Region" value={report.deceased.region} />
            </div>
          </div>

          {/* Death circumstances */}
          <div className="mb-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Death Circumstances</p>
            <div className="space-y-1">
              <InfoRow label="Date of Death" value={formatDate(report.dateOfDeath)} />
              <InfoRow label="Time of Death" value={report.timeOfDeath} />
              <InfoRow label="Place of Death" value={report.placeOfDeath} />
              <InfoRow label="Cause of Death" value={report.causeOfDeath} />
              <InfoRow label="Manner of Death" value={report.mannerOfDeath} />
            </div>
            {report.mannerOfDeath !== 'natural' && (
              <div className="mt-2 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-2">
                <AlertTriangle size={14} className="text-amber-600 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-700">Non-natural death — Judicial notification may be required before issuing this certificate.</p>
              </div>
            )}
          </div>

          {/* Informant */}
          <div className="mb-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Informant (Next of Kin)</p>
            <div className="space-y-1">
              <InfoRow label="Name" value={report.informant.name} />
              <InfoRow label="Relationship" value={report.informant.relationship} />
              <InfoRow label="National ID" value={report.informant.nationalId} />
              <InfoRow label="Phone" value={report.informant.phone} />
            </div>
          </div>

          {/* Reporter */}
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Certifying Reporter</p>
            <div className="space-y-1">
              <InfoRow label="Name" value={report.reporter.name} />
              <InfoRow label="License" value={report.reporter.licenseNumber} />
              <InfoRow label="Institution" value={report.reporter.institutionName} />
            </div>
          </div>
        </div>

        {/* Actions */}
        {report.status === 'pending' || report.status === 'under_review' ? (
          <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
            <h3 className="font-semibold text-gray-900">Admin Actions</h3>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Admin Notes</label>
              <textarea className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" rows={3} value={adminNotes} onChange={e => setAdminNotes(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleApprove}>
                <CheckCircle size={15} /> Approve Report
              </Button>
              <Button variant="danger" onClick={() => setShowReject(true)}>
                <XCircle size={15} /> Reject
              </Button>
            </div>
            {showReject && (
              <div className="space-y-2 border-t border-gray-100 pt-4">
                <label className="block text-xs font-semibold text-gray-600">Rejection Reason *</label>
                <textarea className="w-full border border-red-200 rounded-lg px-3 py-2 text-sm" rows={2} value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} />
                <div className="flex gap-2">
                  <Button variant="danger" onClick={handleReject} disabled={!rejectionReason.trim()}>Confirm Rejection</Button>
                  <Button variant="ghost" onClick={() => setShowReject(false)}>Cancel</Button>
                </div>
              </div>
            )}
          </div>
        ) : report.status === 'approved' && !existingCert ? (
          <div className="bg-green-50 border border-cm-green/20 rounded-xl p-5">
            <h3 className="font-semibold text-cm-green mb-2">Report Approved — Issue Certificate</h3>
            <p className="text-xs text-gray-600 mb-4">All information has been verified. Issue the official death certificate to record it permanently on the immutable registry chain.</p>
            <Button onClick={handleIssue}>
              <Award size={15} /> Issue Death Certificate
            </Button>
          </div>
        ) : existingCert ? (
          <div className="bg-green-50 border border-cm-green/20 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle size={20} className="text-cm-green" />
            <div>
              <p className="font-semibold text-cm-green">Certificate On Chain</p>
              <p className="font-mono text-sm text-gray-700">{existingCert.certificateNumber}</p>
            </div>
            <Button size="sm" variant="outline" className="ml-auto" onClick={() => navigate('death-certificate-view', { deathCertificateId: existingCert.id })}>
              View Certificate
            </Button>
          </div>
        ) : null}
      </div>
    </Layout>
  )
}
