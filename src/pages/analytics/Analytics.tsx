import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts'
import { TrendingUp, Award, Globe } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader, StatCard } from '../../components/layout/Layout'
import { REGIONS, REGION_CODES } from '../../data/cameroon'
import type { CameroonRegion } from '../../types'

export function Analytics() {
  const { reports, certificates, courtOrders } = useStore()

  // --- Regional breakdown ---
  const regionalData = REGIONS.map(region => ({
    name: REGION_CODES[region as CameroonRegion],
    fullName: region,
    certificates: certificates.filter(c => c.region === region).length,
    pending: reports.filter(r => r.reporter.region === region && (r.status === 'pending' || r.status === 'under_review')).length,
    rejected: reports.filter(r => r.reporter.region === region && r.status === 'rejected').length,
  }))

  // --- Monthly trend (last 6 months) ---
  const now = new Date()
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
    const label = d.toLocaleString('default', { month: 'short', year: '2-digit' })
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    return {
      month: label,
      certificates: certificates.filter(c => c.issuedAt.startsWith(monthStr)).length,
      reports: reports.filter(r => r.submittedAt.startsWith(monthStr)).length,
    }
  })

  // --- Gender distribution ---
  const maleCount = certificates.filter(c => c.child.gender === 'male').length
  const femaleCount = certificates.filter(c => c.child.gender === 'female').length
  const genderData = [
    { name: 'Male / Masculin', value: maleCount, color: '#0d47a1' },
    { name: 'Female / Féminin', value: femaleCount, color: '#CE1126' },
  ]

  // --- Status breakdown ---
  const statusData = [
    { name: 'Registered', value: reports.filter(r => r.status === 'registered').length, color: '#007A33' },
    { name: 'Pending', value: reports.filter(r => r.status === 'pending').length, color: '#FCD116' },
    { name: 'Under Review', value: reports.filter(r => r.status === 'under_review').length, color: '#0d47a1' },
    { name: 'Rejected', value: reports.filter(r => r.status === 'rejected').length, color: '#CE1126' },
  ]

  // --- Regional efficiency (registered / total submitted) ---
  const efficiencyData = REGIONS.map(region => {
    const total = reports.filter(r => r.reporter.region === region).length
    const registered = reports.filter(r => r.reporter.region === region && r.status === 'registered').length
    const rate = total > 0 ? Math.round((registered / total) * 100) : 0
    return { region: REGION_CODES[region as CameroonRegion], fullName: region, rate, total, registered }
  }).sort((a, b) => b.rate - a.rate)

  const topRegion = efficiencyData[0]
  const amendedCerts = certificates.filter(c => c.amendments.length > 0).length

  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title="Analytics & Statistics / Statistiques"
          subtitle="National birth registration insights across all 10 regions"
        />

        {/* Top stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Certificates" value={certificates.length} color="green" sub="All regions · All time" />
          <StatCard label="Total Reports Filed" value={reports.length} color="blue" sub="Doctor/hospital submissions" />
          <StatCard label="Court Amendments" value={amendedCerts} color="yellow" sub="Certificates amended by court order" />
          <StatCard label="Court Orders Issued" value={courtOrders.length} color="purple" sub="By judges across all regions" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Monthly trend */}
          <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={18} className="text-gov-700" />
              <h3 className="font-semibold text-gray-900">Registration Trend / Tendance mensuelle</h3>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="certificates" stroke="#007A33" strokeWidth={2} dot={{ r: 4 }} name="Certificates" />
                <Line type="monotone" dataKey="reports" stroke="#0d47a1" strokeWidth={2} dot={{ r: 4 }} name="Reports Filed" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Gender distribution */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4">Gender Distribution / Répartition par sexe</h3>
            {maleCount + femaleCount === 0 ? (
              <p className="text-sm text-gray-400 text-center mt-8">No data yet</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={genderData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                      {genderData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {genderData.map(d => (
                    <div key={d.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                        <span className="text-gray-600">{d.name}</span>
                      </div>
                      <span className="font-bold">{d.value} ({maleCount + femaleCount > 0 ? Math.round(d.value / (maleCount + femaleCount) * 100) : 0}%)</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Regional bar chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Globe size={18} className="text-gov-700" />
            <h3 className="font-semibold text-gray-900">Certificates by Region / Actes par région</h3>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={regionalData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                formatter={(value, name) => [value, name]}
                labelFormatter={label => {
                  const d = regionalData.find(r => r.name === label)
                  return d?.fullName ?? label
                }}
              />
              <Legend />
              <Bar dataKey="certificates" name="Certificates" fill="#007A33" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill="#FCD116" radius={[4, 4, 0, 0]} />
              <Bar dataKey="rejected" name="Rejected" fill="#CE1126" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Regional leaderboard */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <Award size={18} className="text-cm-yellow" />
              <h3 className="font-semibold text-gray-900">Regional Efficiency Leaderboard</h3>
            </div>
            <div className="space-y-3">
              {efficiencyData.map((d, i) => (
                <div key={d.region} className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${
                    i === 0 ? 'bg-cm-yellow text-gray-900' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-600' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 truncate">{d.fullName}</span>
                      <span className="text-sm font-bold text-gov-700 ml-2">{d.rate}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${d.rate}%`,
                          backgroundColor: i === 0 ? '#FCD116' : i <= 2 ? '#007A33' : '#0d47a1',
                        }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{d.registered}/{d.total} registered</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status pie + summary */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4">Report Status Overview</h3>
            {reports.length === 0 ? (
              <p className="text-sm text-gray-400">No data yet.</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={statusData.filter(d => d.value > 0)} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                      {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {statusData.map(d => (
                    <div key={d.name} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                      <span className="text-gray-600">{d.name}:</span>
                      <span className="font-bold">{d.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {topRegion && topRegion.total > 0 && (
              <div className="mt-4 bg-cm-green/10 border border-cm-green/30 rounded-lg p-3">
                <p className="text-xs text-cm-green font-semibold">🏆 Top performing region</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">{topRegion.fullName} — {topRegion.rate}% efficiency</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
