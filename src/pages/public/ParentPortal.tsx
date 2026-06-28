import { useState } from 'react'
import { Search, CheckCircle, Clock, XCircle, ArrowLeft, Baby, ChevronRight } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { StatusBadge } from '../../components/ui/Badge'
import { formatDate, formatDateTime } from '../../utils/format'
import type { BirthReport, BirthCertificate } from '../../types'

type SearchResult =
  | { type: 'certificate'; data: BirthCertificate }
  | { type: 'report'; data: BirthReport }
  | { type: 'not-found' }
  | null

export function ParentPortal() {
  const { navigate, reports, certificates } = useStore()
  const [motherCNI, setMotherCNI] = useState('')
  const [childDOB, setChildDOB] = useState('')
  const [result, setResult] = useState<SearchResult>(null)
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    if (!motherCNI.trim() || !childDOB) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 700))

    // Check certificates first
    const cert = certificates.find(
      c => c.mother.nationalId.toLowerCase() === motherCNI.trim().toLowerCase() &&
        c.child.dateOfBirth === childDOB
    )
    if (cert) { setResult({ type: 'certificate', data: cert }); setLoading(false); return }

    // Check reports
    const report = reports.find(
      r => r.mother.nationalId.toLowerCase() === motherCNI.trim().toLowerCase() &&
        r.child.dateOfBirth === childDOB
    )
    if (report) { setResult({ type: 'report', data: report }); setLoading(false); return }

    setResult({ type: 'not-found' })
    setLoading(false)
  }

  const statusIcons = {
    pending: <Clock size={40} className="text-amber-400" />,
    under_review: <Clock size={40} className="text-blue-400" />,
    approved: <CheckCircle size={40} className="text-cm-green" />,
    registered: <CheckCircle size={40} className="text-cm-green" />,
    rejected: <XCircle size={40} className="text-cm-red" />,
  }

  const statusMessages: Record<string, { title: string; desc: string; color: string }> = {
    pending: {
      title: 'En attente de traitement / Awaiting Review',
      desc: 'Your birth report has been received and is waiting for an admin to begin review. This usually takes 1–3 business days.',
      color: 'bg-amber-50 border-amber-200',
    },
    under_review: {
      title: 'En cours d\'examen / Under Review',
      desc: 'An admin is currently reviewing your birth report and verifying the provided documents. You will be notified once complete.',
      color: 'bg-blue-50 border-blue-200',
    },
    approved: {
      title: 'Approuvé — En attente d\'enregistrement / Approved',
      desc: 'Your birth report has been approved. The birth certificate will be issued shortly.',
      color: 'bg-green-50 border-green-200',
    },
    registered: {
      title: 'Acte de naissance émis / Certificate Issued',
      desc: 'The birth certificate has been issued and is now in the national registry. You can verify it using the certificate number.',
      color: 'bg-green-50 border-green-200',
    },
    rejected: {
      title: 'Rejeté / Rejected',
      desc: 'Your birth report was rejected. Please see the reason below and contact the hospital or doctor who submitted it.',
      color: 'bg-red-50 border-red-200',
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f2447] to-[#1a3a6b]">
      {/* Flag */}
      <div className="flex h-1.5">
        <div className="flex-1 bg-cm-green" /><div className="flex-1 bg-cm-red" /><div className="flex-1 bg-cm-yellow" />
      </div>

      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between">
        <button onClick={() => navigate('landing')} className="flex items-center gap-2 text-white/70 hover:text-white text-sm transition-colors">
          <ArrowLeft size={16} /> Back / Retour
        </button>
        <div className="flex items-center gap-3 text-white">
          <span className="text-2xl">🇨🇲</span>
          <div>
            <p className="font-bold text-sm">BUNEC — Parent Portal</p>
            <p className="text-xs text-white/50">Track your child's registration</p>
          </div>
        </div>
      </header>

      <div className="max-w-xl mx-auto px-6 py-8">
        {/* Search card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <Baby size={32} className="text-gov-700" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Suivi de Dossier</h1>
            <p className="text-sm text-gray-500 mt-1">Track your child's birth registration status</p>
          </div>

          <div className="space-y-4">
            <Input
              label="Mother's CNI Number / N° CNI de la mère"
              required
              value={motherCNI}
              onChange={e => { setMotherCNI(e.target.value); setResult(null) }}
              placeholder="e.g. CNI-CTR-1992-005501"
              hint="As submitted by the doctor/hospital"
            />
            <Input
              label="Child's Date of Birth / Date de naissance de l'enfant"
              required
              type="date"
              value={childDOB}
              onChange={e => { setChildDOB(e.target.value); setResult(null) }}
            />
            <Button
              onClick={handleSearch}
              loading={loading}
              size="lg"
              className="w-full justify-center"
              disabled={!motherCNI.trim() || !childDOB}
            >
              <Search size={16} /> Check Status / Vérifier
            </Button>
          </div>

          {/* Demo helper */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-center text-gray-400 mb-2">Demo — try these:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                { cni: 'CNI-CTR-1992-005501', dob: '2026-06-15', label: 'Pending report' },
                { cni: 'CNI-CTR-1990-003451', dob: '2026-05-10', label: 'Registered cert' },
                { cni: 'CNI-CTR-1995-006700', dob: '2026-06-20', label: 'Under review' },
              ].map(d => (
                <button
                  key={d.label}
                  onClick={() => { setMotherCNI(d.cni); setChildDOB(d.dob); setResult(null) }}
                  className="text-xs bg-gray-100 hover:bg-gray-200 px-2.5 py-1 rounded-full text-gray-600 transition-colors"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Result */}
        {result === null ? null : result.type === 'not-found' ? (
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <XCircle size={40} className="text-gray-300 mx-auto mb-3" />
            <h2 className="font-bold text-gray-800 mb-1">No Record Found / Aucun dossier trouvé</h2>
            <p className="text-sm text-gray-500">
              No birth report or certificate was found for these details. Please verify the mother's CNI and child's date of birth, or contact the doctor/hospital that performed the delivery.
            </p>
          </div>
        ) : result.type === 'certificate' ? (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="bg-cm-green p-5 text-white text-center">
              <CheckCircle size={40} className="mx-auto mb-2" />
              <h2 className="font-bold text-lg">Certificate Issued / Acte émis ✓</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label="Child / Enfant" value={`${result.data.child.firstName} ${result.data.child.lastName}`} bold />
                <Info label="Certificate No." value={result.data.certificateNumber} bold />
                <Info label="Date of Birth" value={formatDate(result.data.child.dateOfBirth)} />
                <Info label="Gender" value={result.data.child.gender === 'male' ? 'Male' : 'Female'} />
                <Info label="Issued / Émis le" value={formatDate(result.data.issuedAt)} />
                <Info label="Region" value={result.data.region} />
              </div>
              {result.data.amendments.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-700">
                  This certificate has {result.data.amendments.length} court-ordered amendment(s).
                </div>
              )}
              <Button
                variant="secondary"
                className="w-full justify-center"
                onClick={() => navigate('public-certificate', { certificateId: result.data.id })}
              >
                View Full Certificate <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        ) : (
          <div className={`bg-white rounded-2xl shadow-lg overflow-hidden border-2 ${statusMessages[result.data.status]?.color ?? 'border-gray-200'}`}>
            <div className="p-6 text-center border-b border-gray-100">
              {statusIcons[result.data.status]}
              <h2 className="font-bold text-lg text-gray-900 mt-3">
                {statusMessages[result.data.status]?.title}
              </h2>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                {statusMessages[result.data.status]?.desc}
              </p>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Report Number</span>
                <span className="font-mono font-bold text-gray-800">{result.data.reportNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Child</span>
                <span className="font-semibold">{result.data.child.firstName} {result.data.child.lastName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Submitted</span>
                <span>{formatDateTime(result.data.submittedAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Status</span>
                <StatusBadge status={result.data.status} />
              </div>
              {result.data.status === 'rejected' && result.data.rejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-xs font-semibold text-red-700 mb-1">Reason for rejection:</p>
                  <p className="text-xs text-red-600">{result.data.rejectionReason}</p>
                </div>
              )}
              {result.data.adminNotes && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <p className="text-xs text-gray-500">{result.data.adminNotes}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center text-white/30 text-xs pb-6">
        <p>BUNEC — Bureau National de l'État Civil du Cameroun</p>
        <div className="flex h-0.5 mt-3 max-w-xs mx-auto">
          <div className="flex-1 bg-cm-green/40" /><div className="flex-1 bg-cm-red/40" /><div className="flex-1 bg-cm-yellow/40" />
        </div>
      </div>
    </div>
  )
}

function Info({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className={bold ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}>{value}</p>
    </div>
  )
}
