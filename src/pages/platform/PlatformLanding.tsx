import { useStore } from '../../store/useStore'
import { Shield, Globe, Cpu, BarChart2, Lock, Zap, CheckCircle, ArrowRight, FileText, Heart, Cross } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { MOCK_COUNTRY_TENANTS } from '../../data/mockData'

const PLANS = [
  {
    name: 'Community',
    price: 'Free',
    sub: 'For small municipalities',
    color: 'border-gray-200',
    badge: 'bg-gray-100 text-gray-600',
    features: ['Up to 3 regions', 'Birth certificates', '1 admin account', 'Community support'],
  },
  {
    name: 'Starter',
    price: '$299/mo',
    sub: 'For regional governments',
    color: 'border-blue-200',
    badge: 'bg-blue-100 text-blue-700',
    features: ['Up to 5 regions', 'Birth + Death certificates', '10 admin accounts', 'AI assistant (FR/EN)', 'Email support'],
  },
  {
    name: 'Government',
    price: '$999/mo',
    sub: 'For national civil registries',
    color: 'border-cm-green border-2',
    badge: 'bg-green-100 text-cm-green',
    highlight: true,
    features: ['Unlimited regions', 'Birth + Death + Marriage', 'Unlimited users', 'AI assistant + analytics', 'Court order system', 'Audit trail', 'Priority SLA'],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    sub: 'Multi-country & large populations',
    color: 'border-purple-200',
    badge: 'bg-purple-100 text-purple-700',
    features: ['Everything in Government', 'Multi-country management', 'White-label + custom branding', 'API access', 'Dedicated deployment', '24/7 SLA'],
  },
]

const FEATURES = [
  { icon: Lock, title: 'Immutable Hash Chain', desc: 'Every certificate is permanently linked using a DJB2 cryptographic chain. Records cannot be altered or deleted once issued.' },
  { icon: Cpu, title: 'AI-Powered Workflow', desc: 'Built-in bilingual AI assistant (French/English) guides registrars through complex cases, reducing errors by up to 70%.' },
  { icon: Globe, title: 'Multi-Region Architecture', desc: 'Supports unlimited administrative regions. Each region operates independently while contributing to the national registry.' },
  { icon: Shield, title: 'Role-Based Access Control', desc: 'Doctors, hospitals, administrators, judges, and super admins — each with strict, audited access boundaries.' },
  { icon: BarChart2, title: 'Real-Time Analytics', desc: 'Live dashboards showing regional performance, certificate issuance rates, and pending workloads for national oversight.' },
  { icon: Zap, title: 'Court Order Integration', desc: 'Judges issue court orders digitally. Super admins review and apply amendments with full cross-verification and audit trail.' },
]

const statusColor: Record<string, string> = {
  live: 'bg-green-100 text-cm-green',
  trial: 'bg-blue-100 text-blue-700',
  onboarding: 'bg-amber-100 text-amber-700',
  pipeline: 'bg-gray-100 text-gray-500',
}

export function PlatformLanding() {
  const { navigate } = useStore()
  const liveCount = MOCK_COUNTRY_TENANTS.filter(t => t.status === 'live').length
  const totalCerts = MOCK_COUNTRY_TENANTS.reduce((s, t) => s + t.stats.certificates, 0)
  const totalCountries = MOCK_COUNTRY_TENANTS.length

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cm-green to-gov-700 flex items-center justify-center">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold text-gray-900 tracking-tight">CivilChain</span>
              <span className="ml-2 text-xs text-gray-400 font-medium">Platform</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('platform-dashboard')} className="text-sm text-gray-500 hover:text-gray-900 font-medium transition">Platform Dashboard</button>
            <button onClick={() => navigate('landing')} className="text-sm text-gov-700 hover:text-gov-900 font-medium transition">Cameroon Demo →</button>
            <button onClick={() => navigate('login')} className="px-4 py-2 text-sm font-semibold bg-cm-green text-white rounded-lg hover:bg-cm-green/90 transition">
              Access System
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gov-900 to-gray-900" />
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        <div className="relative max-w-6xl mx-auto px-6 py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-8">
            <span className="w-2 h-2 rounded-full bg-cm-green animate-pulse" />
            <span className="text-white/80 text-xs font-medium">{liveCount} country live · {totalCerts.toLocaleString()} certificates issued</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6">
            Civil Registry<br />
            <span className="bg-gradient-to-r from-cm-green to-emerald-400 bg-clip-text text-transparent">Infrastructure for Africa</span>
          </h1>
          <p className="text-lg text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
            CivilChain provides governments with a complete, AI-powered civil registry platform — births, deaths, and marriages — secured by an immutable cryptographic hash chain. Deploy in days, not years.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Button onClick={() => navigate('landing')} className="px-8 py-3 text-base">
              View Live Demo <ArrowRight size={18} />
            </Button>
            <button onClick={() => navigate('platform-dashboard')} className="px-8 py-3 text-base font-semibold text-white border border-white/20 rounded-xl hover:bg-white/10 transition">
              Platform Dashboard
            </button>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { label: 'Countries Deployed', value: `${totalCountries}` },
            { label: 'Certificates On Chain', value: totalCerts.toLocaleString() },
            { label: 'Certificate Types', value: '3' },
            { label: 'Avg Uptime', value: '99.7%' },
          ].map(s => (
            <div key={s.label}>
              <p className="text-3xl font-extrabold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Certificate types */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Complete Civil Registry Suite</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Three registry modules, one platform. All records permanently linked on a single national hash chain.</p>
        </div>
        <div className="grid grid-cols-3 gap-6">
          {[
            { icon: FileText, color: 'text-cm-green bg-green-50', title: 'Birth Certificates', desc: 'Doctor submits birth report → admin verifies → certificate issued and hash-locked. Supports multiple births, CNI cross-check, and amendment via court order.' },
            { icon: Cross, color: 'text-gray-600 bg-gray-50', title: 'Death Certificates', desc: 'Medical certification of death → administrative verification → immutable death certificate. Tracks cause, manner, and informant (next of kin) details.' },
            { icon: Heart, color: 'text-pink-500 bg-pink-50', title: 'Marriage Certificates', desc: "Officiant submits marriage report with both spouses' CNIs. Admin verifies both parties, then issues a marriage certificate permanently recorded with cryptographic proof." },
          ].map(item => (
            <div key={item.title} className="bg-white rounded-2xl border border-gray-100 p-6 hover:border-gray-200 transition hover:shadow-md">
              <div className={`w-12 h-12 rounded-xl ${item.color} flex items-center justify-center mb-4`}>
                <item.icon size={22} />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Built for Government Scale</h2>
            <p className="text-gray-500">Every feature designed around the real constraints of African civil registries.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition">
                <div className="w-10 h-10 rounded-xl bg-gov-50 flex items-center justify-center mb-4">
                  <f.icon size={20} className="text-gov-700" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2 text-sm">{f.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Country deployments */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Country Deployments</h2>
          <p className="text-gray-500">Active and upcoming deployments across francophone Africa.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MOCK_COUNTRY_TENANTS.map(country => (
            <div key={country.id} className={`bg-white rounded-2xl border p-5 hover:shadow-md transition ${country.status === 'live' ? 'border-green-200' : 'border-gray-100'}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{country.flag}</span>
                  <div>
                    <p className="font-bold text-gray-900">{country.name}</p>
                    <p className="text-xs text-gray-400">{country.capital} · {(country.population / 1000000).toFixed(1)}M pop.</p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full ${statusColor[country.status]}`}>{country.status}</span>
              </div>

              {country.status === 'live' || country.status === 'trial' ? (
                <>
                  <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                    {[
                      { label: 'Births', value: country.stats.births },
                      { label: 'Deaths', value: country.stats.deaths },
                      { label: 'Marriages', value: country.stats.marriages },
                    ].map(s => (
                      <div key={s.label} className="bg-gray-50 rounded-lg p-2">
                        <p className="font-bold text-gray-900 text-sm">{s.value.toLocaleString()}</p>
                        <p className="text-[10px] text-gray-400">{s.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-3 text-xs">
                    <span className="text-gray-400">Plan: <span className="font-semibold text-gray-700 capitalize">{country.plan}</span></span>
                    <span className="text-gray-400">Uptime: <span className="font-semibold text-cm-green">{country.uptime}%</span></span>
                  </div>
                </>
              ) : (
                <div className="mt-3 bg-gray-50 rounded-lg p-3 text-xs text-gray-400 text-center">
                  {country.status === 'onboarding' ? 'Integration in progress…' : 'In pipeline — contact for timeline'}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Transparent Pricing</h2>
            <p className="text-gray-500">All plans include hosting, updates, and AI assistance.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {PLANS.map(plan => (
              <div key={plan.name} className={`bg-white rounded-2xl border p-6 flex flex-col ${plan.color} ${plan.highlight ? 'shadow-lg' : ''}`}>
                {plan.highlight && (
                  <div className="text-[10px] font-bold uppercase tracking-widest text-cm-green text-center mb-3">Most Popular</div>
                )}
                <span className={`self-start text-xs font-bold px-2 py-1 rounded-full mb-3 ${plan.badge}`}>{plan.name}</span>
                <p className="text-2xl font-extrabold text-gray-900 mb-0.5">{plan.price}</p>
                <p className="text-xs text-gray-400 mb-5">{plan.sub}</p>
                <ul className="space-y-2 flex-1 mb-6">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-xs text-gray-600">
                      <CheckCircle size={13} className="text-cm-green shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-2 rounded-lg text-sm font-semibold transition ${plan.highlight ? 'bg-cm-green text-white hover:bg-cm-green/90' : 'border border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
                  Get started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-gray-900 to-gov-900">
        <div className="max-w-3xl mx-auto px-6 py-24 text-center">
          <h2 className="text-4xl font-extrabold text-white mb-4">Ready to modernize your civil registry?</h2>
          <p className="text-white/70 mb-10 text-lg">Join {totalCountries} countries already deploying CivilChain. Live in 30 days or less.</p>
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => navigate('landing')} className="px-8 py-3 bg-cm-green text-white font-semibold rounded-xl hover:bg-cm-green/90 transition text-sm">
              View Live Demo
            </button>
            <button className="px-8 py-3 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition text-sm">
              Schedule a Call
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cm-green to-gov-700 flex items-center justify-center">
              <Shield size={14} className="text-white" />
            </div>
            <span className="font-bold text-gray-700">CivilChain Platform</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span>© 2026 CivilChain</span>
            <span>·</span>
            <button onClick={() => navigate('landing')} className="hover:text-gray-700 transition">Cameroon Live Demo</button>
            <span>·</span>
            <button onClick={() => navigate('platform-dashboard')} className="hover:text-gray-700 transition">Platform Dashboard</button>
          </div>
        </div>
      </footer>
    </div>
  )
}
