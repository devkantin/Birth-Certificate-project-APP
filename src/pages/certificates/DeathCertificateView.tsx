import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { formatDate, formatDateTime } from '../../utils/format'
import { Shield, ChevronLeft, Cross } from 'lucide-react'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs font-semibold text-gray-800 text-right max-w-[60%]">{value || '—'}</span>
    </div>
  )
}

export function DeathCertificateView() {
  const { deathCertificates, navigate, selectedDeathCertificateId, currentUser } = useStore()
  const cert = selectedDeathCertificateId ? deathCertificates.find(c => c.id === selectedDeathCertificateId) : null

  if (!cert) {
    return (
      <Layout>
        <div className="p-8 max-w-4xl mx-auto">
          <PageHeader title="Death Certificates" subtitle="Issued death certificates" />
          <div className="space-y-3">
            {deathCertificates.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-400">No death certificates issued yet.</div>
            ) : deathCertificates.map(c => (
              <div key={c.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:border-gray-200 cursor-pointer transition"
                onClick={() => navigate('death-certificate-view', { deathCertificateId: c.id })}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono font-bold text-gray-900">{c.certificateNumber}</p>
                    <p className="text-sm text-gray-600">{c.deceased.firstName} {c.deceased.lastName} — DOD: {formatDate(c.dateOfDeath)}</p>
                    <p className="text-xs text-gray-400">{c.region} · Issued {formatDateTime(c.issuedAt)}</p>
                  </div>
                  <Badge variant="gray">Death Certificate</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Layout>
    )
  }

  const backView = currentUser?.role === 'admin' ? 'admin-dashboard' : 'doctor-dashboard'

  return (
    <Layout>
      <div className="p-8 max-w-2xl mx-auto">
        <PageHeader
          title="Death Certificate / Acte de Décès"
          subtitle={cert.certificateNumber}
          actions={
            <Button variant="ghost" onClick={() => navigate(backView)}>
              <ChevronLeft size={16} /> Back
            </Button>
          }
        />

        {/* Certificate document */}
        <div className="bg-white rounded-2xl shadow-sm border-2 border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-3">
              <Cross size={24} className="text-white" />
            </div>
            <p className="text-white/70 text-xs uppercase tracking-widest mb-1">République du Cameroun</p>
            <h1 className="text-xl font-bold text-white">ACTE DE DÉCÈS</h1>
            <p className="text-white/70 text-xs uppercase tracking-widest mt-1">Death Certificate</p>
          </div>

          {/* Certificate number & hash */}
          <div className="bg-gray-50 border-b border-gray-100 px-6 py-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Certificate Number</p>
              <p className="font-mono font-bold text-gray-900 text-sm">{cert.certificateNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">Chain Index</p>
              <p className="font-mono text-sm text-gray-700">#{cert.chainIndex}</p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Deceased */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Deceased / Défunt(e)</p>
              <Row label="Full Name" value={`${cert.deceased.firstName} ${cert.deceased.lastName}`} />
              <Row label="Date of Birth" value={formatDate(cert.deceased.dateOfBirth)} />
              <Row label="Gender" value={cert.deceased.gender} />
              <Row label="Nationality" value={cert.deceased.nationality} />
              <Row label="Occupation" value={cert.deceased.occupation} />
              <Row label="Marital Status" value={cert.deceased.maritalStatus} />
              <Row label="Region" value={cert.deceased.region} />
            </div>

            {/* Death */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Death Details / Détails du Décès</p>
              <Row label="Date of Death" value={formatDate(cert.dateOfDeath)} />
              <Row label="Time of Death" value={cert.timeOfDeath} />
              <Row label="Place of Death" value={cert.placeOfDeath} />
              <Row label="Cause of Death" value={cert.causeOfDeath} />
              <Row label="Manner of Death" value={cert.mannerOfDeath} />
            </div>

            {/* Informant */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Informant / Déclarant</p>
              <Row label="Name" value={cert.informant.name} />
              <Row label="Relationship" value={cert.informant.relationship} />
              <Row label="National ID" value={cert.informant.nationalId} />
              <Row label="Phone" value={cert.informant.phone} />
            </div>

            {/* Issued by */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Registration / Enregistrement</p>
              <Row label="Issued By" value={cert.issuedByName} />
              <Row label="Region" value={cert.region} />
              <Row label="Issue Date" value={formatDateTime(cert.issuedAt)} />
            </div>

            {/* Hash chain */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <div className="flex items-center gap-2 mb-3">
                <Shield size={16} className="text-cm-green" />
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Cryptographic Integrity / Intégrité Cryptographique</p>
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
