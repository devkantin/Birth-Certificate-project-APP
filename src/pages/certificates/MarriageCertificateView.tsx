import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { formatDate, formatDateTime } from '../../utils/format'
import { Shield, ChevronLeft, Heart } from 'lucide-react'
import type { SpouseInfo } from '../../types'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs font-semibold text-gray-800 text-right max-w-[60%]">{value || '—'}</span>
    </div>
  )
}

function SpouseCol({ title, spouse }: { title: string; spouse: SpouseInfo }) {
  return (
    <div>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">{title}</p>
      <Row label="Full Name" value={`${spouse.firstName} ${spouse.lastName}`} />
      <Row label="National ID" value={spouse.nationalId} />
      <Row label="Date of Birth" value={formatDate(spouse.dateOfBirth)} />
      <Row label="Occupation" value={spouse.occupation} />
      <Row label="Region" value={spouse.region} />
      <Row label="Father" value={spouse.fatherName} />
      <Row label="Mother" value={spouse.motherName} />
    </div>
  )
}

export function MarriageCertificateView() {
  const { marriageCertificates, navigate, selectedMarriageCertificateId, currentUser } = useStore()
  const cert = selectedMarriageCertificateId ? marriageCertificates.find(c => c.id === selectedMarriageCertificateId) : null

  if (!cert) {
    return (
      <Layout>
        <div className="p-8 max-w-4xl mx-auto">
          <PageHeader title="Marriage Certificates" subtitle="Issued marriage certificates" />
          <div className="space-y-3">
            {marriageCertificates.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-400">No marriage certificates issued yet.</div>
            ) : marriageCertificates.map(c => (
              <div key={c.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:border-gray-200 cursor-pointer transition"
                onClick={() => navigate('marriage-certificate-view', { marriageCertificateId: c.id })}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono font-bold text-gray-900">{c.certificateNumber}</p>
                    <p className="text-sm text-gray-600">{c.spouse1.firstName} {c.spouse1.lastName} & {c.spouse2.firstName} {c.spouse2.lastName}</p>
                    <p className="text-xs text-gray-400">{c.region} · Married {formatDate(c.dateOfMarriage)}</p>
                  </div>
                  <Badge variant="gray">Marriage Certificate</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Layout>
    )
  }

  const backView = currentUser?.role === 'admin' ? 'admin-dashboard' : 'judge-dashboard'

  return (
    <Layout>
      <div className="p-8 max-w-2xl mx-auto">
        <PageHeader
          title="Marriage Certificate / Acte de Mariage"
          subtitle={cert.certificateNumber}
          actions={
            <Button variant="ghost" onClick={() => navigate(backView)}>
              <ChevronLeft size={16} /> Back
            </Button>
          }
        />

        <div className="bg-white rounded-2xl shadow-sm border-2 border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-pink-600 to-rose-700 p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-3">
              <Heart size={24} className="text-white" />
            </div>
            <p className="text-white/70 text-xs uppercase tracking-widest mb-1">République du Cameroun</p>
            <h1 className="text-xl font-bold text-white">ACTE DE MARIAGE</h1>
            <p className="text-white/70 text-xs uppercase tracking-widest mt-1">Marriage Certificate</p>
          </div>

          <div className="bg-gray-50 border-b border-gray-100 px-6 py-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Certificate Number</p>
              <p className="font-mono font-bold text-gray-900 text-sm">{cert.certificateNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">Date of Marriage</p>
              <p className="font-semibold text-sm text-gray-700">{formatDate(cert.dateOfMarriage)}</p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Spouses side by side */}
            <div className="grid grid-cols-2 gap-6">
              <SpouseCol title="Époux 1 / Spouse 1" spouse={cert.spouse1} />
              <SpouseCol title="Époux 2 / Spouse 2" spouse={cert.spouse2} />
            </div>

            {/* Ceremony */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Ceremony / Cérémonie</p>
              <Row label="Date" value={formatDate(cert.dateOfMarriage)} />
              <Row label="Place" value={cert.placeOfMarriage} />
              <Row label="Type" value={cert.typeOfMarriage} />
              <Row label="Officiant" value={cert.officiantName} />
              <Row label="Officiant Title" value={cert.officiantTitle} />
            </div>

            {/* Witnesses */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Witnesses / Témoins</p>
              <div className="grid grid-cols-2 gap-4">
                {cert.witnesses.map((w, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg p-3 text-xs">
                    <p className="font-bold text-gray-500 mb-1">Témoin {i + 1}</p>
                    <p className="font-semibold">{w.firstName} {w.lastName}</p>
                    <p className="text-gray-400">{w.nationalId}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Registration */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Registration / Enregistrement</p>
              <Row label="Issued By" value={cert.issuedByName} />
              <Row label="Region" value={cert.region} />
              <Row label="Issue Date" value={formatDateTime(cert.issuedAt)} />
            </div>

            {/* Hash */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <div className="flex items-center gap-2 mb-3">
                <Shield size={16} className="text-cm-green" />
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Cryptographic Integrity</p>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide">Certificate Hash</p>
                  <p className="font-mono text-[10px] text-gray-700 break-all">{cert.hash}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide">Previous Hash</p>
                  <p className="font-mono text-[10px] text-gray-400 break-all">{cert.previousHash}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
