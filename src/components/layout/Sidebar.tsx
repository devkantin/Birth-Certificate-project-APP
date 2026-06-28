import {
  LayoutDashboard, FilePlus, Scale, Search, Shield,
  LogOut, ChevronRight, BookOpen, BarChart2, Baby, Bell, Users, Gavel,
  Heart, Cross, Globe,
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import type { View } from '../../types'

interface NavItem {
  label: string
  view: View
  icon: React.ReactNode
  roles: string[]
  badge?: () => number
}

export function Sidebar() {
  const { currentUser, currentView, navigate, logout, courtOrders, users, getMyNotifications, deathReports, marriageReports } = useStore()
  if (!currentUser) return null

  const pendingOrderCount   = courtOrders.filter(o => o.status === 'pending').length
  const pendingUserCount    = users.filter(u => (u.status ?? 'active') === 'pending_approval').length
  const pendingDeathCount   = deathReports.filter(r => r.status === 'pending' || r.status === 'under_review').length
  const pendingMarriageCount = marriageReports.filter(r => r.status === 'pending' || r.status === 'under_review').length

  const myNotifs = getMyNotifications(currentUser.id, currentUser.role, currentUser.region)
  const unreadCount = myNotifs.filter(n => !n.read).length

  const NAV_ITEMS: NavItem[] = [
    { label: 'Dashboard', view: 'doctor-dashboard', icon: <LayoutDashboard size={18} />, roles: ['doctor', 'hospital'], badge: () => unreadCount },
    { label: 'New Birth Report', view: 'submit-report', icon: <FilePlus size={18} />, roles: ['doctor', 'hospital'] },
    { label: 'New Death Report', view: 'submit-death-report', icon: <Cross size={18} />, roles: ['doctor', 'hospital'] },
    { label: 'Dashboard', view: 'admin-dashboard', icon: <LayoutDashboard size={18} />, roles: ['admin'], badge: () => unreadCount },
    { label: 'Birth Reports', view: 'review-report', icon: <FilePlus size={18} />, roles: ['admin'] },
    { label: 'Death Reports', view: 'review-death-report', icon: <Cross size={18} />, roles: ['admin'], badge: () => pendingDeathCount },
    { label: 'Marriage Reports', view: 'review-marriage-report', icon: <Heart size={18} />, roles: ['admin'], badge: () => pendingMarriageCount },
    { label: 'New Marriage Registration', view: 'submit-marriage-report', icon: <Heart size={18} />, roles: ['admin'] },
    { label: 'Verify Certificate', view: 'verify-certificate', icon: <Search size={18} />, roles: ['admin'] },
    { label: 'Analytics', view: 'analytics', icon: <BarChart2 size={18} />, roles: ['admin'] },
    { label: 'Audit Trail', view: 'audit-trail', icon: <BookOpen size={18} />, roles: ['admin'] },
    { label: 'Dashboard', view: 'judge-dashboard', icon: <LayoutDashboard size={18} />, roles: ['judge'], badge: () => unreadCount },
    { label: 'Issue Court Order', view: 'issue-court-order', icon: <Scale size={18} />, roles: ['judge'] },
    { label: 'Submit Marriage Report', view: 'submit-marriage-report', icon: <Heart size={18} />, roles: ['judge'] },
    { label: 'National Overview', view: 'super-admin-dashboard', icon: <Shield size={18} />, roles: ['super_admin'], badge: () => unreadCount },
    { label: 'Court Orders', view: 'review-court-order', icon: <Gavel size={18} />, roles: ['super_admin'], badge: () => pendingOrderCount },
    { label: 'User Management', view: 'user-management', icon: <Users size={18} />, roles: ['super_admin'], badge: () => pendingUserCount },
    { label: 'Platform Dashboard', view: 'platform-dashboard', icon: <Globe size={18} />, roles: ['super_admin'] },
    { label: 'Analytics', view: 'analytics', icon: <BarChart2 size={18} />, roles: ['super_admin'] },
    { label: 'Audit Trail', view: 'audit-trail', icon: <BookOpen size={18} />, roles: ['super_admin'] },
    { label: 'Verify Certificate', view: 'verify-certificate', icon: <Search size={18} />, roles: ['super_admin'] },
  ]

  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(currentUser.role))

  const roleColors: Record<string, string> = {
    doctor:     'bg-blue-100 text-blue-800',
    hospital:   'bg-purple-100 text-purple-800',
    admin:      'bg-amber-100 text-amber-800',
    judge:      'bg-red-100 text-red-800',
    super_admin:'bg-gray-100 text-gray-800',
  }
  const roleLabels: Record<string, string> = {
    doctor:     'Médecin / Doctor',
    hospital:   'Hôpital / Hospital',
    admin:      "Officier d'État Civil",
    judge:      'Magistrat / Judge',
    super_admin:'Super Administrateur',
  }

  return (
    <aside className="w-64 bg-[#0f2447] flex flex-col h-full text-white shrink-0">
      {/* Logo */}
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center font-bold text-lg">
            🇨🇲
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">BUNEC</p>
            <p className="text-xs text-white/50 leading-tight">Bureau National de l'État Civil</p>
          </div>
        </div>
      </div>

      {/* Notification banner */}
      {unreadCount > 0 && (
        <button
          onClick={() => navigate(
            currentUser.role === 'admin' ? 'admin-dashboard' :
            currentUser.role === 'super_admin' ? 'super-admin-dashboard' :
            currentUser.role === 'judge' ? 'judge-dashboard' :
            'doctor-dashboard'
          )}
          className="mx-3 mt-3 flex items-center gap-2 bg-cm-yellow/20 border border-cm-yellow/40 rounded-lg px-3 py-2 text-cm-yellow text-xs font-medium hover:bg-cm-yellow/30 transition-colors"
        >
          <Bell size={14} className="animate-pulse" />
          <span>{unreadCount} unread notification{unreadCount > 1 ? 's' : ''}</span>
        </button>
      )}

      {/* User card */}
      <div className="p-4 border-b border-white/10 mt-1">
        <div className="bg-white/10 rounded-lg p-3">
          <p className="font-semibold text-sm truncate">{currentUser.name}</p>
          <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[currentUser.role]}`}>
            {roleLabels[currentUser.role]}
          </span>
          {currentUser.region && (
            <p className="text-xs text-white/50 mt-1">{currentUser.region} Region</p>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleItems.map(item => {
          const active = currentView === item.view
          const badgeCount = item.badge?.()
          return (
            <button
              key={item.view + item.label}
              onClick={() => navigate(item.view)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                active ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {badgeCount && badgeCount > 0 && (
                <span className="min-w-5 h-5 px-1 bg-cm-red rounded-full text-white text-xs flex items-center justify-center font-bold">
                  {badgeCount}
                </span>
              )}
              {active && !badgeCount && <ChevronRight size={14} />}
            </button>
          )
        })}

        {/* Parent Portal shortcut */}
        <div className="pt-2 mt-2 border-t border-white/10">
          <button
            onClick={() => navigate('parent-portal')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/50 hover:bg-white/10 hover:text-white transition-colors text-left"
          >
            <Baby size={18} />
            <span>Parent Portal</span>
          </button>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          Sign Out / Déconnexion
        </button>
      </div>

      {/* Cameroon flag stripe */}
      <div className="flex h-1">
        <div className="flex-1 bg-cm-green" />
        <div className="flex-1 bg-cm-red" />
        <div className="flex-1 bg-cm-yellow" />
      </div>
    </aside>
  )
}
