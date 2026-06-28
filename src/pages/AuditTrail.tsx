import { BookOpen, Filter } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../store/useStore'
import { Layout, PageHeader } from '../components/layout/Layout'
import { formatDateTime } from '../utils/format'
import { REGIONS } from '../data/cameroon'

const ACTION_COLORS: Record<string, string> = {
  REPORT_SUBMITTED:   'bg-blue-100 text-blue-800',
  REVIEW_STARTED:     'bg-indigo-100 text-indigo-800',
  REPORT_APPROVED:    'bg-green-100 text-green-800',
  REPORT_REJECTED:    'bg-red-100 text-red-800',
  REPORT_REGISTERED:  'bg-purple-100 text-purple-800',
  CERTIFICATE_ISSUED: 'bg-emerald-100 text-emerald-800',
  COURT_ORDER_ISSUED: 'bg-amber-100 text-amber-800',
  AMENDMENT_APPLIED:  'bg-orange-100 text-orange-800',
  USER_LOGIN:         'bg-gray-100 text-gray-600',
  USER_LOGOUT:        'bg-gray-100 text-gray-500',
}

export function AuditTrail() {
  const { auditLog, currentUser } = useStore()
  const [filterRegion, setFilterRegion] = useState('')
  const [filterAction, setFilterAction] = useState('')
  const [filterRole, setFilterRole] = useState('')

  let filtered = [...auditLog].sort((a, b) => b.timestamp.localeCompare(a.timestamp))

  if (currentUser?.role === 'admin' && currentUser.region) {
    filtered = filtered.filter(e => e.region === currentUser.region || e.region === 'National')
  }

  if (filterRegion) filtered = filtered.filter(e => e.region === filterRegion)
  if (filterAction) filtered = filtered.filter(e => e.action.includes(filterAction))
  if (filterRole) filtered = filtered.filter(e => e.userRole === filterRole)

  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title="Audit Trail / Journal d'audit"
          subtitle="Immutable log of all system actions — every action is permanently recorded"
        />

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6 flex flex-wrap gap-3 items-center">
          <Filter size={16} className="text-gray-400" />
          <select
            value={filterRegion}
            onChange={e => setFilterRegion(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-gov-500"
          >
            <option value="">All Regions</option>
            {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
            <option value="National">National</option>
          </select>
          <select
            value={filterAction}
            onChange={e => setFilterAction(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-gov-500"
          >
            <option value="">All Actions</option>
            <option value="REPORT">Reports</option>
            <option value="CERTIFICATE">Certificates</option>
            <option value="COURT">Court Orders</option>
            <option value="USER">Users</option>
          </select>
          <select
            value={filterRole}
            onChange={e => setFilterRole(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-gov-500"
          >
            <option value="">All Roles</option>
            <option value="doctor">Doctor</option>
            <option value="hospital">Hospital</option>
            <option value="admin">Admin</option>
            <option value="judge">Judge</option>
            <option value="super_admin">Super Admin</option>
          </select>
          <span className="text-xs text-gray-400 ml-auto">{filtered.length} entries</span>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100 flex items-center gap-2">
            <BookOpen size={18} className="text-gov-700" />
            <h2 className="font-semibold text-gray-900">System Log</h2>
            <span className="text-xs text-gray-400 ml-auto">Read-only — immutable</span>
          </div>

          <div className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <p className="p-8 text-center text-gray-400">No audit entries match your filter.</p>
            ) : (
              filtered.map(entry => (
                <div key={entry.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="shrink-0 pt-1">
                      <div className={`w-2.5 h-2.5 rounded-full ${
                        entry.action.includes('SUBMITTED') ? 'bg-blue-400' :
                        entry.action.includes('ISSUED') || entry.action.includes('APPROVED') ? 'bg-cm-green' :
                        entry.action.includes('REJECTED') ? 'bg-cm-red' :
                        entry.action.includes('COURT') || entry.action.includes('AMENDMENT') ? 'bg-amber-400' :
                        'bg-gray-300'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-2 mb-1">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${ACTION_COLORS[entry.action] ?? 'bg-gray-100 text-gray-600'}`}>
                          {entry.action}
                        </span>
                        <span className="text-xs text-gray-500">{entry.entityType}</span>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{entry.region}</span>
                      </div>
                      <p className="text-sm text-gray-800">{entry.details}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span className="font-medium text-gray-600">{entry.userName}</span>
                        <span>({entry.userRole})</span>
                        <span>·</span>
                        <span>{formatDateTime(entry.timestamp)}</span>
                        <span className="font-mono text-gray-300">{entry.id}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
