import { useState } from 'react'
import { Users, CheckCircle, XCircle, Clock, Shield, Search } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { formatDateTime } from '../../utils/format'

const ROLE_LABELS: Record<string, string> = {
  doctor: 'Médecin / Doctor',
  hospital: 'Hôpital / Hospital',
  judge: 'Magistrat / Judge',
  admin: "Officier d'État Civil",
  super_admin: 'Super Admin',
}

const STATUS_COLORS: Record<string, 'yellow' | 'green' | 'red' | 'gray'> = {
  pending_approval: 'yellow',
  active: 'green',
  suspended: 'red',
}

export function UserManagement() {
  const { users, approveUser, rejectUser } = useStore()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'pending_approval' | 'active' | 'suspended'>('all')
  const [confirming, setConfirming] = useState<{ id: string; action: 'approve' | 'reject' } | null>(null)

  // Don't show super_admins
  const manageable = users.filter(u => u.role !== 'super_admin')

  const filtered = manageable.filter(u => {
    const matchFilter = filter === 'all' || (u.status ?? 'active') === filter
    const matchSearch = !search.trim() || [u.name, u.username, u.region ?? ''].join(' ').toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const pendingCount = manageable.filter(u => (u.status ?? 'active') === 'pending_approval').length

  const handleApprove = (id: string) => { approveUser(id); setConfirming(null) }
  const handleReject  = (id: string) => { rejectUser(id);  setConfirming(null) }

  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title="User Management / Gestion des comptes"
          subtitle="Review and approve account registrations"
        />

        {/* Pending callout */}
        {pendingCount > 0 && (
          <div className="mb-6 flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-5 py-3">
            <Clock size={18} className="text-amber-600 shrink-0" />
            <p className="text-sm font-medium text-amber-800">
              {pendingCount} account{pendingCount > 1 ? 's' : ''} awaiting your approval
            </p>
            <button onClick={() => setFilter('pending_approval')} className="ml-auto text-xs text-amber-700 underline font-medium">
              Show pending
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search name, username, region…"
              className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gov-500"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'pending_approval', 'active', 'suspended'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  filter === f ? 'bg-gov-700 text-white border-gov-700' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {f === 'all' ? 'All' : f === 'pending_approval' ? 'Pending' : f.charAt(0).toUpperCase() + f.slice(1)}
                {f === 'pending_approval' && pendingCount > 0 && (
                  <span className="ml-1 bg-amber-500 text-white rounded-full px-1.5 text-[10px]">{pendingCount}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-gray-400">
              <Users size={36} className="mx-auto mb-3 opacity-30" />
              <p>{filter === 'pending_approval' ? 'No pending accounts.' : 'No users match your search.'}</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filtered.map(user => {
                const status = (user.status ?? 'active') as string
                const isConfirming = confirming?.id === user.id
                return (
                  <div key={user.id} className={`p-5 transition-colors ${status === 'pending_approval' ? 'bg-amber-50/50' : 'hover:bg-gray-50'}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${
                          status === 'pending_approval' ? 'bg-amber-100' :
                          status === 'active' ? 'bg-green-100' : 'bg-gray-100'
                        }`}>
                          {user.role === 'doctor' ? '👨‍⚕️' : user.role === 'hospital' ? '🏥' : user.role === 'judge' ? '⚖️' : '🛡️'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-gray-900">{user.name}</p>
                            <Badge variant={STATUS_COLORS[status] ?? 'gray'}>
                              {status === 'pending_approval' ? 'Pending Approval' : status.charAt(0).toUpperCase() + status.slice(1)}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5 font-mono">{user.username}</p>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="text-xs text-gray-500">{ROLE_LABELS[user.role]}</span>
                            {user.region && <span className="text-xs text-gray-400">· {user.region}</span>}
                            {user.institutionName && <span className="text-xs text-gray-400">· {user.institutionName}</span>}
                            {user.court && <span className="text-xs text-gray-400">· {user.court}</span>}
                          </div>
                          {user.licenseNumber && (
                            <p className="text-xs text-gray-400 mt-0.5">License: <span className="font-mono">{user.licenseNumber}</span></p>
                          )}
                          {user.createdAt && (
                            <p className="text-xs text-gray-400 mt-0.5">Registered: {formatDateTime(user.createdAt)}</p>
                          )}
                          {user.approvedAt && (
                            <p className="text-xs text-gray-400">Approved: {formatDateTime(user.approvedAt)}</p>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="shrink-0">
                        {status === 'pending_approval' && !isConfirming && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => setConfirming({ id: user.id, action: 'approve' })}
                            >
                              <CheckCircle size={13} /> Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="!border-cm-red !text-cm-red hover:!bg-red-50"
                              onClick={() => setConfirming({ id: user.id, action: 'reject' })}
                            >
                              <XCircle size={13} /> Reject
                            </Button>
                          </div>
                        )}
                        {status === 'active' && !isConfirming && (
                          <div className="flex items-center gap-2">
                            <Shield size={14} className="text-cm-green" />
                            <span className="text-xs text-cm-green font-medium">Active</span>
                          </div>
                        )}
                        {status === 'suspended' && !isConfirming && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setConfirming({ id: user.id, action: 'approve' })}
                          >
                            Re-activate
                          </Button>
                        )}

                        {isConfirming && (
                          <div className={`rounded-lg border p-3 text-right space-y-2 min-w-[200px] ${confirming.action === 'approve' ? 'bg-green-50 border-cm-green/30' : 'bg-red-50 border-cm-red/30'}`}>
                            <p className={`text-xs font-semibold ${confirming.action === 'approve' ? 'text-cm-green' : 'text-cm-red'}`}>
                              {confirming.action === 'approve' ? 'Approve this account?' : 'Reject registration?'}
                            </p>
                            <div className="flex gap-2 justify-end">
                              <Button size="sm" variant="outline" onClick={() => setConfirming(null)}>Cancel</Button>
                              <Button
                                size="sm"
                                className={confirming.action === 'reject' ? '!bg-cm-red hover:!bg-red-700' : ''}
                                onClick={() => confirming.action === 'approve' ? handleApprove(user.id) : handleReject(user.id)}
                              >
                                {confirming.action === 'approve' ? <><CheckCircle size={12} /> Approve</> : <><XCircle size={12} /> Reject</>}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
