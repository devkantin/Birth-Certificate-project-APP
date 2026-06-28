import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { formatDate, formatDateTime } from '../../utils/format'
import { ChevronLeft, CheckCircle, XCircle, Award, Heart } from 'lucide-react'
import type { SpouseInfo } from '../../types'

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

function SpouseCard({ title, spouse }: { title: string; spouse: SpouseInfo }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">{title}</p>
      <div className="space-y-1">
        <InfoRow label="Full Name" value={`${spouse.firstName} ${spouse.lastName}`} />
        <InfoRow label="National ID" value={spouse.nationalId} />
        <InfoRow label="Date of Birth" value={formatDate(spouse.dateOfBirth)} />
        <InfoRow label="Nationality" value={spouse.nationality} />
        <InfoRow label="Occupation" value={spouse.occupation} />
        <InfoRow label="Region" value={spouse.region} />
        <InfoRow label="Status Before" value={spouse.maritalStatusBefore} />
        <InfoRow label="Father" value={spouse.fatherName} />
        <InfoRow label="Mother" value={spouse.motherName} />
      </div>
    </div>
  )
}

export function ReviewMarriageReport() {
  const { marriageReports, marriageCertificates, updateMarriageReportStatus, registerMarriageCertificate, navigate, selectedMarriageReportId } = useStore()
  const [adminNotes, setAdminNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [showReject, setShowReject] = useState(false)
  const [issued, setIssued] = useState<string | null>(null)

  const report = selectedMarriageReportId ? marriageReports.find(r => r.id === selectedMarriageReportId) : null

  if (!report) {
    return (
      <Layout>
        <div className="p-8 max-w-4xl mx-auto">
          <PageHeader title="Marriage Reports / Actes de Mariage" subtitle="Select a report to review" />
          <div className="space-y-3">
            {marriageReports.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
                <p className="text-gray-400">No marriage reports submitted yet.</p>
              </div>
            ) : (
              marriageReports.map(r => (
                <div key={r.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:border-gray-200 cursor-pointer transition"
                  onClick={() => navigate('review-marriage-report', { marriageReportId: r.id })}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">{r.reportNumber}</p>
                      <p className="text-sm text-gray-600">{r.spouse1.firstName} {r.spouse1.lastName} & {r.spouse2.firstName} {r.spouse2.lastName}</p>
                      <p className="text-xs text-gray-400">{r.region} · {formatDate(r.dateOfMarriage)} · Submitted {formatDateTime(r.submittedAt)}</p>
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

  const existingCert = marriageCertificates.find(c => c.reportId === report.id)

  const handleApprove = () => { updateMarriageReportStatus(report.id, 'approved', adminNotes) }
  const handleReject = () => {
    if (!rejectionReason.trim()) return
    updateMarriageReportStatus(report.id, 'rejected', adminNotes, rejectionReason)
    setShowReject(false)
  }
  const handleIssue = () => {
    const cert = registerMarriageCertificate(report.id)
    if (cert) setIssued(cert.certificateNumber)
  }

  return (
    <Layout>
      <div className="p-8 max-w-3xl mx-auto space-y-5">
        <PageHeader
          title="Marriage Report Review"
          subtitle={report.reportNumber}
          actions={
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => navigate('review-marriage-report')}>
                <ChevronLeft size={16} /> All Reports
              </Button>
              <Button variant="ghost" onClick={() => navigate('admin-dashboard')}>Dashboard</Button>
            </div>
          }
        />

        {issued && (
          <div className="flex items-center gap-3 bg-pink-50 border border-pink-200 rounded-xl p-4">
            <Heart size={20} className="text-pink-500" />
            <div>
              <p className="font-semibold text-pink-700">Marriage Certificate Issued</p>
              <p className="text-xs text-gray-600">Certificate Number: <span className="font-mono font-bold">{issued}</span></p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Report Status</h3>
            <Badge variant={statusColors[report.status] as 'yellow' | 'blue' | 'green' | 'red' | 'gray'}>{report.status}</Badge>
          </div>

          {/* Spouses */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <SpouseCard title="Spouse 1" spouse={report.spouse1} />
            <SpouseCard title="Spouse 2" spouse={report.spouse2} />
          </div>

          {/* Ceremony */}
          <div className="mb-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Ceremony</p>
            <div className="space-y-1">
              <InfoRow label="Date" value={formatDate(report.dateOfMarriage)} />
              <InfoRow label="Place" value={report.placeOfMarriage} />
              <InfoRow label="Type" value={report.typeOfMarriage} />
              <InfoRow label="Officiant" value={report.officiantName} />
              <InfoRow label="Officiant Title" value={report.officiantTitle} />
              <InfoRow label="Region" value={report.region} />
            </div>
          </div>

          {/* Witnesses */}
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Witnesses</p>
            <div className="grid grid-cols-2 gap-4">
              {report.witnesses.map((w, i) => (
                <div key={i} className="bg-gray-50 rounded-lg p-3 space-y-1">
                  <p className="text-xs font-bold text-gray-400">Witness {i + 1}</p>
                  <InfoRow label="Name" value={`${w.firstName} ${w.lastName}`} />
                  <InfoRow label="ID" value={w.nationalId} />
                  <InfoRow label="Phone" value={w.phone} />
                </div>
              ))}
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
              <Button onClick={handleApprove}><CheckCircle size={15} /> Approve Report</Button>
              <Button variant="danger" onClick={() => setShowReject(true)}><XCircle size={15} /> Reject</Button>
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
          <div className="bg-pink-50 border border-pink-200 rounded-xl p-5">
            <h3 className="font-semibold text-pink-700 mb-2">Report Approved — Issue Certificate</h3>
            <p className="text-xs text-gray-600 mb-4">Both parties verified. Issue the official marriage certificate and permanently record it on the civil registry chain.</p>
            <Button onClick={handleIssue}><Award size={15} /> Issue Marriage Certificate</Button>
          </div>
        ) : existingCert ? (
          <div className="bg-pink-50 border border-pink-200 rounded-xl p-4 flex items-center gap-3">
            <Heart size={20} className="text-pink-500" />
            <div>
              <p className="font-semibold text-pink-700">Certificate On Chain</p>
              <p className="font-mono text-sm text-gray-700">{existingCert.certificateNumber}</p>
            </div>
            <Button size="sm" variant="outline" className="ml-auto" onClick={() => navigate('marriage-certificate-view', { marriageCertificateId: existingCert.id })}>
              View
            </Button>
          </div>
        ) : null}
      </div>
    </Layout>
  )
}
