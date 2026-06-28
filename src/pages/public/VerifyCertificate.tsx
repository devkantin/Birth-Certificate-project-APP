import { useState } from 'react'
import { Search, CheckCircle, XCircle, ArrowLeft, Shield } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { formatDate } from '../../utils/format'

export function VerifyCertificate() {
  const { certificates, navigate, currentUser } = useStore()
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState(false)

  const result = searched && query ? certificates.find(c =>
    c.certificateNumber.toLowerCase() === query.trim().toLowerCase()
  ) : null

  const handleSearch = () => {
    setSearched(true)
  }

  const hasLayout = !!currentUser

  const Content = () => (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-gov-50 flex items-center justify-center mx-auto mb-3">
            <Shield size={28} className="text-gov-700" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Verify Certificate / Vérifier un acte</h2>
          <p className="text-sm text-gray-500 mt-1">Enter the certificate number to verify its authenticity</p>
        </div>

        <div className="flex gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setSearched(false) }}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="CMR/CTR/2026/000001"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gov-500"
            />
          </div>
          <Button size="lg" onClick={handleSearch}>Verify</Button>
        </div>

        {searched && !result && query && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
            <XCircle className="text-cm-red shrink-0" size={24} />
            <div>
              <p className="font-semibold text-red-800">Not Found / Introuvable</p>
              <p className="text-sm text-red-600">No certificate with number "{query}" exists in the national registry.</p>
            </div>
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-300 rounded-xl">
              <CheckCircle className="text-cm-green shrink-0" size={24} />
              <div>
                <p className="font-semibold text-green-800">Certificate Verified / Acte vérifié</p>
                <p className="text-sm text-green-600">This certificate exists in the official national registry.</p>
              </div>
              <StatusBadge status={result.status} />
            </div>

            <div className="border border-gray-200 rounded-xl p-5 space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-gray-400">Certificate No.</p>
                  <p className="font-bold text-gov-700">{result.certificateNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Registration No.</p>
                  <p className="font-medium">{result.registrationNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Child / Enfant</p>
                  <p className="font-semibold">{result.child.firstName} {result.child.lastName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Date of Birth / Naissance</p>
                  <p className="font-medium">{formatDate(result.child.dateOfBirth)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Region</p>
                  <p className="font-medium">{result.region}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Issued / Émis le</p>
                  <p className="font-medium">{formatDate(result.issuedAt)}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400 mb-1">Integrity Hash / Empreinte d'intégrité</p>
                <p className="font-mono text-xs text-gray-600 break-all">{result.hash}</p>
              </div>

              {result.amendments.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-sm text-amber-800 font-medium">
                    This certificate has {result.amendments.length} court-ordered amendment(s). / Cet acte a {result.amendments.length} modification(s) judiciaire(s).
                  </p>
                </div>
              )}
            </div>

            <Button
              variant="secondary"
              className="w-full justify-center"
              onClick={() => navigate('certificate-view', { certificateId: result.id })}
            >
              View Full Certificate / Voir l'acte complet
            </Button>
          </div>
        )}

        {!searched && (
          <div className="mt-4 text-center text-xs text-gray-400">
            <p>Try: <button onClick={() => setQuery('CMR/CTR/2026/000001')} className="text-gov-700 hover:underline">CMR/CTR/2026/000001</button> or <button onClick={() => setQuery('CMR/LIT/2025/000089')} className="text-gov-700 hover:underline">CMR/LIT/2025/000089</button></p>
          </div>
        )}
      </div>
    </div>
  )

  if (!hasLayout) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <div className="max-w-2xl mx-auto mb-6">
          <button onClick={() => navigate('landing')} className="flex items-center gap-2 text-gov-700 hover:underline text-sm">
            <ArrowLeft size={16} /> Back to Home
          </button>
        </div>
        <Content />
      </div>
    )
  }

  return (
    <Layout>
      <div className="p-8">
        <PageHeader title="Verify Certificate / Vérifier un Acte" subtitle="Search the national registry" />
        <Content />
      </div>
    </Layout>
  )
}
