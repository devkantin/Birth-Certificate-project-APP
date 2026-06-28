import { useStore } from '../../store/useStore'
import { Layout, PageHeader, StatCard } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Globe, Shield, TrendingUp, Server, Zap, ArrowRight, FileText, Heart, Cross } from 'lucide-react'
import type { CountryTenant } from '../../types'

const statusConfig: Record<CountryTenant['status'], { label: string; color: 'green' | 'blue' | 'yellow' | 'gray' | 'red'; dot: string }> = {
  live:        { label: 'Live',        color: 'green',  dot: 'bg-cm-green animate-pulse' },
  trial:       { label: 'Trial',       color: 'blue',   dot: 'bg-blue-500' },
  onboarding:  { label: 'Onboarding', color: 'yellow', dot: 'bg-amber-500 animate-pulse' },
  pipeline:    { label: 'Pipeline',    color: 'gray',   dot: 'bg-gray-400' },
}

const planBadge: Record<CountryTenant['plan'], string> = {
  community:  'bg-gray-100 text-gray-600',
  starter:    'bg-blue-100 text-blue-700',
  government: 'bg-green-100 text-cm-green',
  enterprise: 'bg-purple-100 text-purple-700',
}

export function PlatformDashboard() {
  const { countryTenants, navigate, currentUser } = useStore()

  const live = countryTenants.filter(t => t.status === 'live')
  const totalCerts = countryTenants.reduce((s, t) => s + t.stats.certificates, 0)
  const totalBirths = countryTenants.reduce((s, t) => s + t.stats.births, 0)
  const totalDeaths = countryTenants.reduce((s, t) => s + t.stats.deaths, 0)
  const totalMarriages = countryTenants.reduce((s, t) => s + t.stats.marriages, 0)
  const avgUptime = live.length > 0 ? (live.reduce((s, t) => s + t.uptime, 0) / live.length).toFixed(1) : '—'

  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title="CivilChain — Platform Dashboard"
          subtitle="Multi-country civil registry infrastructure overview"
          actions={
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate('platform-landing')}>
                <Globe size={16} /> Platform Site
              </Button>
              {currentUser && (
                <Button variant="ghost" onClick={() => navigate('super-admin-dashboard')}>
                  Cameroon Dashboard
                </Button>
              )}
            </div>
          }
        />

        {/* Top stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <StatCard label="Countries" value={countryTenants.length} color="blue" sub={`${live.length} live`} />
          <StatCard label="Total Certificates" value={totalCerts.toLocaleString()} color="green" sub="All types" />
          <StatCard label="Births" value={totalBirths.toLocaleString()} color="green" sub="Registered" />
          <StatCard label="Deaths" value={totalDeaths.toLocaleString()} color="gray" sub="Registered" />
          <StatCard label="Marriages" value={totalMarriages.toLocaleString()} color="purple" sub="Registered" />
        </div>

        {/* Global registry breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {[
            { icon: FileText, label: 'Birth Certificates', value: totalBirths, color: 'text-cm-green', bg: 'bg-green-50' },
            { icon: Cross, label: 'Death Certificates', value: totalDeaths, color: 'text-gray-600', bg: 'bg-gray-50' },
            { icon: Heart, label: 'Marriage Certificates', value: totalMarriages, color: 'text-pink-500', bg: 'bg-pink-50' },
          ].map(item => (
            <div key={item.label} className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center`}>
                <item.icon size={22} className={item.color} />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-gray-900">{item.value.toLocaleString()}</p>
                <p className="text-xs text-gray-500">{item.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Infrastructure health */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
          {[
            { icon: Server, label: 'Avg Uptime', value: `${avgUptime}%`, sub: 'Live deployments', good: true },
            { icon: Shield, label: 'Hash Chain Integrity', value: '100%', sub: 'All nodes verified', good: true },
            { icon: Zap, label: 'AI Assistant', value: 'Active', sub: 'FR/EN on all nodes', good: true },
            { icon: TrendingUp, label: 'MoM Growth', value: '+15.2%', sub: 'Avg across live', good: true },
          ].map(item => (
            <div key={item.label} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-2">
                <item.icon size={16} className="text-gov-700" />
                <p className="text-xs text-gray-500">{item.label}</p>
              </div>
              <p className={`text-xl font-extrabold ${item.good ? 'text-cm-green' : 'text-cm-red'}`}>{item.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{item.sub}</p>
            </div>
          ))}
        </div>

        {/* Country table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100 flex items-center gap-2">
            <Globe size={18} className="text-gov-700" />
            <h2 className="font-semibold text-gray-900">Country Deployments</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left p-4 text-gray-500 font-medium">Country</th>
                  <th className="text-center p-4 text-gray-500 font-medium">Status</th>
                  <th className="text-center p-4 text-gray-500 font-medium">Plan</th>
                  <th className="text-center p-4 text-gray-500 font-medium">Births</th>
                  <th className="text-center p-4 text-gray-500 font-medium">Deaths</th>
                  <th className="text-center p-4 text-gray-500 font-medium">Marriages</th>
                  <th className="text-center p-4 text-gray-500 font-medium">Total Certs</th>
                  <th className="text-center p-4 text-gray-500 font-medium">Uptime</th>
                  <th className="text-center p-4 text-gray-500 font-medium">Growth</th>
                  <th className="text-left p-4 text-gray-500 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {countryTenants.map(country => {
                  const sc = statusConfig[country.status]
                  return (
                    <tr key={country.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{country.flag}</span>
                          <div>
                            <p className="font-semibold text-gray-900">{country.name}</p>
                            <p className="text-xs text-gray-400">{country.capital} · {(country.population / 1000000).toFixed(1)}M</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${sc.dot}`} />
                          <Badge variant={sc.color}>{sc.label}</Badge>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${planBadge[country.plan]}`}>
                          {country.plan}
                        </span>
                      </td>
                      <td className="p-4 text-center font-semibold text-cm-green">{country.stats.births.toLocaleString() || '—'}</td>
                      <td className="p-4 text-center font-semibold text-gray-600">{country.stats.deaths.toLocaleString() || '—'}</td>
                      <td className="p-4 text-center font-semibold text-pink-500">{country.stats.marriages.toLocaleString() || '—'}</td>
                      <td className="p-4 text-center font-bold text-gray-900">{country.stats.certificates.toLocaleString() || '—'}</td>
                      <td className="p-4 text-center">
                        {country.uptime > 0
                          ? <span className={`text-sm font-bold ${country.uptime >= 99 ? 'text-cm-green' : 'text-amber-500'}`}>{country.uptime}%</span>
                          : <span className="text-gray-300">—</span>
                        }
                      </td>
                      <td className="p-4 text-center">
                        {country.monthlyGrowth > 0
                          ? <span className="text-sm font-bold text-cm-green">+{country.monthlyGrowth}%</span>
                          : <span className="text-gray-300">—</span>
                        }
                      </td>
                      <td className="p-4">
                        {country.status === 'live' && country.code === 'CM' && (
                          <button
                            onClick={() => navigate('super-admin-dashboard')}
                            className="flex items-center gap-1 text-xs text-gov-700 font-semibold hover:text-gov-900 transition"
                          >
                            Open <ArrowRight size={12} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Revenue estimate */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-gov-900 to-gray-900 rounded-xl p-6 text-white">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={18} className="text-cm-green" />
              <h3 className="font-bold">Revenue Projection</h3>
            </div>
            <p className="text-4xl font-extrabold mb-1">$1,298<span className="text-lg text-white/50">/mo</span></p>
            <p className="text-white/60 text-xs mb-4">Current contracted revenue · 2 paying tenants</p>
            <div className="space-y-2">
              {countryTenants.filter(t => t.plan !== 'community').map(t => (
                <div key={t.id} className="flex items-center justify-between text-xs">
                  <span className="text-white/70">{t.flag} {t.name}</span>
                  <span className={`font-semibold capitalize ${planBadge[t.plan].split(' ')[1]}`}>
                    {t.plan === 'government' ? '$999/mo' : t.plan === 'starter' ? '$299/mo' : t.plan === 'enterprise' ? 'Custom' : 'Free'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Globe size={18} className="text-gov-700" />
              <h3 className="font-bold text-gray-900">Pipeline Value</h3>
            </div>
            <p className="text-4xl font-extrabold text-gray-900 mb-1">$12,000+<span className="text-lg text-gray-400">/mo</span></p>
            <p className="text-gray-400 text-xs mb-4">If DRC (Enterprise) + Gabon (Starter) close</p>
            <div className="space-y-3">
              {countryTenants.filter(t => t.status === 'pipeline' || t.status === 'onboarding').map(t => (
                <div key={t.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{t.flag}</span>
                    <span className="text-sm text-gray-700">{t.name}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full capitalize ${planBadge[t.plan]}`}>{t.plan}</span>
                  </div>
                  <Badge variant={statusConfig[t.status].color}>{t.status}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
