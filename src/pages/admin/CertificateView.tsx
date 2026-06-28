import { ArrowLeft, Shield, Lock, AlertTriangle, Printer } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { formatDate, formatDateTime, genderLabel } from '../../utils/format'
import { shortHash } from '../../utils/hash'

export function CertificateView() {
  const { selectedCertificateId, certificates, navigate, currentUser } = useStore()
  const cert = certificates.find(c => c.id === selectedCertificateId)

  if (!cert) {
    return (
      <Layout>
        <div className="p-8">
          <p className="text-gray-500">Certificate not found.</p>
          <Button variant="ghost" onClick={() => navigate('admin-dashboard')} className="mt-3"><ArrowLeft size={16} /> Back</Button>
        </div>
      </Layout>
    )
  }

  const backView = currentUser?.role === 'admin' || currentUser?.role === 'super_admin' ? 'admin-dashboard' : 'verify-certificate'

  return (
    <Layout>
      <div className="p-8 max-w-4xl mx-auto">
        <PageHeader
          title="Birth Certificate / Acte de Naissance"
          subtitle={cert.certificateNumber}
          actions={
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => navigate(backView)}>
                <ArrowLeft size={16} /> Back
              </Button>
              <Button variant="outline" onClick={() => window.print()} className="no-print">
                <Printer size={16} /> Print
              </Button>
            </div>
          }
        />

        {/* Hash integrity banner */}
        <div className="bg-gov-700 text-white rounded-xl p-4 mb-6 flex items-center gap-3">
          <Lock size={20} />
          <div>
            <p className="font-semibold text-sm">Cryptographic Hash / Empreinte Cryptographique</p>
            <p className="font-mono text-xs text-white/70 mt-0.5">{cert.hash}</p>
          </div>
          <div className="ml-auto flex items-center gap-1 text-cm-yellow">
            <Shield size={16} />
            <span className="text-sm font-medium">Immutable</span>
          </div>
        </div>

        {/* Certificate */}
        <div className="bg-white rounded-2xl shadow-lg border-4 border-cm-green relative overflow-hidden print-cert">
          {/* Watermark */}
          <div className="watermark text-cm-green select-none">BUNEC</div>

          {/* Header */}
          <div className="bg-[#0f2447] text-white p-6 text-center">
            <div className="flex h-1 mb-4">
              <div className="flex-1 bg-cm-green" /><div className="flex-1 bg-cm-red" /><div className="flex-1 bg-cm-yellow" />
            </div>
            <p className="text-xs tracking-[0.3em] uppercase text-white/60 mb-1">République du Cameroun / Republic of Cameroon</p>
            <p className="text-xs tracking-[0.2em] uppercase text-white/50 mb-3">Paix — Travail — Patrie / Peace — Work — Fatherland</p>
            <div className="flex justify-center mb-3">
              <span className="text-5xl">🇨🇲</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-wide uppercase text-cm-yellow">
              Acte de Naissance<br />
              <span className="text-lg font-bold text-white">Birth Certificate</span>
            </h1>
            <p className="text-sm text-white/70 mt-2">Bureau National de l'État Civil (BUNEC)</p>
          </div>

          {/* Certificate meta */}
          <div className="grid grid-cols-3 bg-gray-50 border-b border-gray-200 divide-x divide-gray-200">
            <div className="p-4 text-center">
              <p className="text-xs text-gray-400 uppercase tracking-wider">Numéro / Number</p>
              <p className="font-bold text-gov-700 text-sm mt-1">{cert.certificateNumber}</p>
            </div>
            <div className="p-4 text-center">
              <p className="text-xs text-gray-400 uppercase tracking-wider">Date d'émission / Issued</p>
              <p className="font-bold text-gray-900 text-sm mt-1">{formatDate(cert.issuedAt)}</p>
            </div>
            <div className="p-4 text-center">
              <p className="text-xs text-gray-400 uppercase tracking-wider">Région / Region</p>
              <p className="font-bold text-gray-900 text-sm mt-1">{cert.region}</p>
            </div>
          </div>

          {/* Content */}
          <div className="p-8 space-y-6">
            {/* Child */}
            <Section title="L'Enfant / The Child">
              <Row label="Prénom(s) / First Name(s)" value={cert.child.firstName} highlight />
              <Row label="Nom de Famille / Last Name" value={cert.child.lastName} highlight />
              <Row label="Sexe / Gender" value={genderLabel(cert.child.gender)} />
              <Row label="Date de naissance / Date of Birth" value={formatDate(cert.child.dateOfBirth)} />
              <Row label="Heure / Time" value={cert.child.timeOfBirth} />
              <Row label="Lieu de naissance / Place of Birth" value={`${cert.child.placeOfBirth}, ${cert.child.district}, ${cert.child.region}`} />
              {cert.child.weight && <Row label="Poids / Weight" value={`${cert.child.weight}g`} />}
            </Section>

            {/* Mother */}
            <Section title="La Mère / The Mother">
              <Row label="Nom complet / Full Name" value={`${cert.mother.firstName} ${cert.mother.lastName}`} />
              <Row label="N° CNI" value={cert.mother.nationalId} />
              <Row label="Date de naissance" value={formatDate(cert.mother.dateOfBirth)} />
              <Row label="Nationalité" value={cert.mother.nationality} />
              <Row label="Profession" value={cert.mother.occupation} />
              <Row label="Adresse" value={`${cert.mother.address}, ${cert.mother.region}`} />
            </Section>

            {/* Father */}
            <Section title="Le Père / The Father">
              {cert.father ? (
                <>
                  <Row label="Nom complet / Full Name" value={`${cert.father.firstName} ${cert.father.lastName}`} />
                  <Row label="N° CNI" value={cert.father.nationalId} />
                  <Row label="Date de naissance" value={formatDate(cert.father.dateOfBirth)} />
                  <Row label="Nationalité" value={cert.father.nationality} />
                  <Row label="Profession" value={cert.father.occupation} />
                  <Row label="Adresse" value={`${cert.father.address}, ${cert.father.region}`} />
                </>
              ) : (
                <p className="text-sm text-gray-400 italic col-span-2">Non déclaré / Not declared</p>
              )}
            </Section>

            {/* Witnesses */}
            <Section title="Témoins / Witnesses">
              {cert.witnesses.map((w, i) => (
                <Row key={i} label={`Témoin ${i + 1}`} value={`${w.firstName} ${w.lastName} — CNI: ${w.nationalId}`} />
              ))}
            </Section>

            {/* Declaration */}
            <Section title="Officier d'État Civil / Civil Registry Officer">
              <Row label="Établi par / Issued by" value={cert.issuedByName} />
              <Row label="Le / On" value={formatDateTime(cert.issuedAt)} />
              <Row label="Déclaré par / Reported by" value={`${cert.reporter.name} (${cert.reporter.licenseNumber})`} />
            </Section>
          </div>

          {/* QR Code simulation + hash */}
          <div className="border-t border-gray-200 p-6 flex items-center justify-between gap-6 bg-gray-50">
            <div className="flex-shrink-0">
              <QRSimulation certNumber={cert.certificateNumber} />
            </div>
            <div className="flex-1 text-xs text-gray-500">
              <p className="font-semibold text-gray-700 mb-1">Vérification de l'authenticité / Authenticity Verification</p>
              <p className="font-mono break-all text-gray-400">{cert.hash}</p>
              <p className="mt-1">Chain index: #{cert.chainIndex} · Block hash: {shortHash(cert.hash)}</p>
              <p className="mt-2 text-gov-700 font-medium">
                Vérifiez ce certificat sur bunec.cm/verifier ou via l'application BUNEC
              </p>
            </div>
            <div className="flex-shrink-0 border border-gray-300 rounded p-3 text-center">
              <p className="text-xs text-gray-500 mb-1">Signature officielle</p>
              <div className="w-24 h-12 border-2 border-dashed border-gray-300 rounded flex items-center justify-center">
                <Lock size={16} className="text-gray-300" />
              </div>
              <p className="text-xs text-gray-400 mt-1">[Cachet officiel]</p>
            </div>
          </div>

          {/* Amendments */}
          {cert.amendments.length > 0 && (
            <div className="border-t-4 border-amber-400 p-6 bg-amber-50">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="text-amber-600" size={18} />
                <h3 className="font-bold text-amber-900">Modifications par ordonnance judiciaire / Court-Ordered Amendments</h3>
              </div>
              {cert.amendments.map((amd, i) => (
                <div key={amd.id} className="border border-amber-200 bg-white rounded-lg p-4 mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm">Amendment #{i + 1}</p>
                    <StatusBadge status="amended" />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <div><span className="font-medium">Court Order:</span> {amd.courtOrderNumber}</div>
                    <div><span className="font-medium">Case:</span> {amd.caseNumber}</div>
                    <div><span className="font-medium">Judge:</span> {amd.judgeName}</div>
                    <div><span className="font-medium">Court:</span> {amd.court}</div>
                    <div><span className="font-medium">Order date:</span> {formatDate(amd.orderDate)}</div>
                    <div><span className="font-medium">Applied:</span> {formatDateTime(amd.appliedAt)}</div>
                  </div>
                  <div className="mt-3 space-y-1">
                    <p className="text-xs font-semibold text-gray-700">Changes:</p>
                    {Object.entries(amd.changedFields).map(([field, change]) => (
                      <div key={field} className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500">{field}:</span>
                        <span className="line-through text-red-500">{change.from}</span>
                        <span>→</span>
                        <span className="font-semibold text-cm-green">{change.to}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Reason: {amd.reason}</p>
                  <p className="font-mono text-xs text-gray-400 mt-1">Hash: {shortHash(amd.hash)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-bold text-gov-700 uppercase tracking-wider mb-3 border-b border-gray-200 pb-1">{title}</h3>
      <div className="grid grid-cols-2 gap-x-8 gap-y-2">{children}</div>
    </div>
  )
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className={`text-sm ${highlight ? 'font-bold text-gray-900 text-base' : 'font-medium text-gray-800'}`}>{value}</p>
    </div>
  )
}

function QRSimulation({ certNumber }: { certNumber: string }) {
  const chars = certNumber.split('').map((c, i) => ({
    dark: (c.charCodeAt(0) + i) % 3 !== 0,
  }))
  return (
    <div className="p-2 border-2 border-gray-900 rounded">
      <div className="grid gap-0.5" style={{ gridTemplateColumns: 'repeat(8, 10px)' }}>
        {Array.from({ length: 64 }, (_, i) => (
          <div key={i} className={`w-2.5 h-2.5 ${chars[i % chars.length]?.dark ? 'bg-gray-900' : 'bg-white'}`} />
        ))}
      </div>
      <p className="text-[9px] text-center text-gray-400 mt-1">{certNumber}</p>
    </div>
  )
}
