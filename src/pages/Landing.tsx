import { useState } from 'react'
import { Search, Shield, Lock, Globe, CheckCircle, ArrowRight, Baby } from 'lucide-react'
import { useStore } from '../store/useStore'
import { Button } from '../components/ui/Button'

export function Landing() {
  const { navigate, certificates } = useStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResult, setSearchResult] = useState<'found' | 'not-found' | null>(null)

  const totalCerts = certificates.length
  const thisYear = new Date().getFullYear()
  const thisYearCerts = certificates.filter(c => c.issuedAt.startsWith(thisYear.toString())).length

  const handleSearch = () => {
    if (!searchQuery.trim()) return
    const found = certificates.find(
      c => c.certificateNumber.toLowerCase() === searchQuery.trim().toLowerCase()
    )
    if (found) {
      setSearchResult('found')
      navigate('public-certificate', { certificateId: found.id })
    } else {
      setSearchResult('not-found')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f2447] to-[#1a3a6b] flex flex-col">
      {/* Cameroon flag stripe */}
      <div className="flex h-1.5">
        <div className="flex-1 bg-cm-green" />
        <div className="flex-1 bg-cm-red" />
        <div className="flex-1 bg-cm-yellow" />
      </div>

      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-3xl">
            🇨🇲
          </div>
          <div className="text-white">
            <p className="font-bold text-lg leading-tight">BUNEC</p>
            <p className="text-sm text-white/60">Bureau National de l'État Civil du Cameroun</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => navigate('login')} className="!border-white/40 !text-white hover:!bg-white/10 hover:!text-white">
          Connexion / Login <ArrowRight size={16} />
        </Button>
      </header>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="max-w-3xl">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight mb-4">
            Système National<br />
            <span className="text-cm-yellow">d'Enregistrement</span><br />
            des Naissances
          </h1>
          <p className="text-white/70 text-lg mb-2">National Birth Registration System</p>
          <p className="text-white/50 text-sm mb-10">
            République du Cameroun · 10 Régions · Registres Immuables / Immutable Records
          </p>

          {/* Search bar */}
          <div className="bg-white rounded-2xl p-6 shadow-2xl mb-6 text-left">
            <p className="text-sm font-semibold text-gray-700 mb-3">
              Vérifier un acte de naissance / Verify a Birth Certificate
            </p>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); setSearchResult(null) }}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder="Ex: CMR/CTR/2026/000001"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gov-500"
                />
              </div>
              <Button onClick={handleSearch} size="lg">Vérifier</Button>
            </div>
            {searchResult === 'not-found' && (
              <p className="text-cm-red text-sm mt-3 flex items-center gap-2">
                <span>✗</span> Certificate not found. Please check the number and try again.
              </p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 max-w-2xl w-full mt-4">
          {[
            { label: 'Certificats émis / Issued', value: totalCerts, icon: '📄' },
            { label: `En ${thisYear}`, value: thisYearCerts, icon: '📅' },
            { label: 'Régions couvertes / Regions', value: 10, icon: '🗺️' },
          ].map(s => (
            <div key={s.label} className="bg-white/10 rounded-xl p-4 text-white text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-xs text-white/60">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Quick access portals */}
        <div className="flex gap-3 mt-6 flex-wrap justify-center">
          <button
            onClick={() => navigate('parent-portal')}
            className="flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/20 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Baby size={16} /> Parent Portal — Track your child's registration
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center text-xl font-bold text-gray-900 mb-8">
            Pourquoi ce système / Why this system
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: <Lock className="text-gov-700" size={28} />, title: 'Immuable / Immutable', desc: 'Hash cryptographique sur chaque acte. No record can be altered without detection.' },
              { icon: <Shield className="text-cm-green" size={28} />, title: 'Ordonnance du juge / Court Orders', desc: 'Only a court order by a judge can authorize an amendment.' },
              { icon: <Globe className="text-purple-600" size={28} />, title: 'Centralisé / Centralized', desc: 'All 10 regions on one platform. No data duplication — verified nationally.' },
              { icon: <CheckCircle className="text-cm-red" size={28} />, title: 'Vérifié / Verified', desc: 'Doctor or hospital submits. Admin verifies parents. Then registered.' },
            ].map(f => (
              <div key={f.title} className="bg-gray-50 rounded-xl p-5 text-center border border-gray-100">
                <div className="flex justify-center mb-3">{f.icon}</div>
                <h3 className="font-semibold text-sm text-gray-900 mb-2">{f.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CivilChain Platform Banner */}
      <section className="bg-gradient-to-r from-gray-900 to-gov-900 py-6 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-white font-bold text-sm">Powered by CivilChain Platform</p>
            <p className="text-white/50 text-xs">The civil registry infrastructure for Africa — deploy for your country</p>
          </div>
          <button
            onClick={() => navigate('platform-landing')}
            className="shrink-0 px-4 py-2 border border-white/20 rounded-lg text-white text-xs font-semibold hover:bg-white/10 transition flex items-center gap-2"
          >
            <Globe size={14} />
            CivilChain Platform →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0a1a35] text-white/40 text-xs text-center py-4">
        © {new Date().getFullYear()} BUNEC — République du Cameroun · Ministère de l'Administration Territoriale
        <div className="flex h-0.5 mt-3">
          <div className="flex-1 bg-cm-green/50" />
          <div className="flex-1 bg-cm-red/50" />
          <div className="flex-1 bg-cm-yellow/50" />
        </div>
      </footer>
    </div>
  )
}
