import { Bell, CheckCircle, AlertTriangle, Info, XCircle, Gavel, FileText, Award, ArrowRight } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatDateTime } from '../utils/format'
import type { AppNotification, View } from '../types'

interface NotificationPanelProps {
  maxItems?: number
  showTitle?: boolean
  className?: string
}

const priorityConfig = {
  urgent: { bg: 'bg-red-50 border-red-200', dot: 'bg-cm-red', textAccent: 'text-cm-red' },
  high:   { bg: 'bg-amber-50 border-amber-200', dot: 'bg-amber-500', textAccent: 'text-amber-700' },
  medium: { bg: 'bg-blue-50 border-blue-200', dot: 'bg-gov-600', textAccent: 'text-gov-700' },
  low:    { bg: 'bg-gray-50 border-gray-200', dot: 'bg-gray-400', textAccent: 'text-gray-600' },
}

function typeIcon(type: AppNotification['type']) {
  const cls = 'shrink-0'
  switch (type) {
    case 'court_order_issued':   return <Gavel size={16} className={`${cls} text-cm-red`} />
    case 'court_order_applied':  return <CheckCircle size={16} className={`${cls} text-cm-green`} />
    case 'amendment_applied':    return <Award size={16} className={`${cls} text-amber-600`} />
    case 'report_submitted':     return <FileText size={16} className={`${cls} text-gov-700`} />
    case 'report_approved':      return <CheckCircle size={16} className={`${cls} text-cm-green`} />
    case 'report_rejected':      return <XCircle size={16} className={`${cls} text-cm-red`} />
    case 'certificate_issued':   return <CheckCircle size={16} className={`${cls} text-cm-green`} />
    default:                     return <Info size={16} className={`${cls} text-gray-500`} />
  }
}

export function NotificationPanel({ maxItems = 5, showTitle = true, className = '' }: NotificationPanelProps) {
  const { currentUser, notifications, markNotificationRead, navigate, getMyNotifications } = useStore()
  if (!currentUser) return null

  const mine = getMyNotifications(currentUser.id, currentUser.role, currentUser.region)
  const visible = mine.slice(0, maxItems)
  const unreadCount = mine.filter(n => !n.read).length

  const handleAction = (n: AppNotification) => {
    markNotificationRead(n.id)
    if (n.actionView) {
      navigate(n.actionView as View, {
        reportId: n.actionParams?.reportId,
        certificateId: n.actionParams?.certificateId,
        courtOrderId: n.actionParams?.courtOrderId,
      })
    }
  }

  return (
    <div className={`bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden ${className}`}>
      {showTitle && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-gov-700" />
            <h3 className="font-semibold text-gray-900 text-sm">
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-cm-red text-white text-[10px] font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </h3>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={() => {
                mine.forEach(n => { if (!n.read) markNotificationRead(n.id) })
              }}
              className="text-xs text-gov-600 hover:text-gov-800 font-medium transition-colors"
            >
              Mark all read
            </button>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center px-4">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
            <Bell size={20} className="text-gray-300" />
          </div>
          <p className="text-sm font-medium text-gray-500">No notifications</p>
          <p className="text-xs text-gray-400 mt-1">You're all caught up</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-50">
          {visible.map(n => {
            const { bg, dot, textAccent } = priorityConfig[n.priority]
            return (
              <div
                key={n.id}
                className={`relative px-5 py-3.5 transition-colors ${n.read ? 'bg-white' : bg} cursor-pointer hover:bg-gray-50`}
                onClick={() => handleAction(n)}
              >
                {!n.read && (
                  <span className={`absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full ${dot}`} />
                )}
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{typeIcon(n.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-xs font-semibold leading-tight ${n.read ? 'text-gray-700' : textAccent}`}>
                        {n.title}
                      </p>
                      <div className="flex items-center gap-1 shrink-0">
                        {!n.read && n.priority === 'urgent' && (
                          <span className="text-[9px] font-bold uppercase tracking-wide bg-cm-red text-white px-1.5 py-0.5 rounded-full">
                            Urgent
                          </span>
                        )}
                        <time className="text-[10px] text-gray-400 whitespace-nowrap">
                          {formatDateTime(n.timestamp)}
                        </time>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed line-clamp-2">{n.message}</p>
                    {n.actionView && (
                      <div className={`flex items-center gap-1 mt-1 text-[10px] font-medium ${textAccent}`}>
                        View details <ArrowRight size={10} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {mine.length > maxItems && (
        <div className="px-5 py-2.5 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-400">+{mine.length - maxItems} more notification{mine.length - maxItems !== 1 ? 's' : ''}</p>
        </div>
      )}
    </div>
  )
}

export function NotificationBadge() {
  const { currentUser, getMyNotifications } = useStore()
  if (!currentUser) return null
  const mine = getMyNotifications(currentUser.id, currentUser.role, currentUser.region)
  const unread = mine.filter(n => !n.read).length
  if (unread === 0) return null
  return (
    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-cm-red text-white text-[10px] font-bold px-1">
      {unread > 9 ? '9+' : unread}
    </span>
  )
}

export function AlertBanner() {
  const { currentUser, getMyNotifications, markNotificationRead } = useStore()
  if (!currentUser) return null
  const mine = getMyNotifications(currentUser.id, currentUser.role, currentUser.region)
  const urgent = mine.filter(n => !n.read && n.priority === 'urgent')
  if (urgent.length === 0) return null

  return (
    <div className="mb-4 space-y-2">
      {urgent.map(n => (
        <div key={n.id} className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertTriangle size={18} className="text-cm-red shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-cm-red">{n.title}</p>
            <p className="text-xs text-red-700 mt-0.5">{n.message}</p>
          </div>
          <button
            onClick={() => markNotificationRead(n.id)}
            className="text-red-400 hover:text-cm-red transition-colors shrink-0"
          >
            <XCircle size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
