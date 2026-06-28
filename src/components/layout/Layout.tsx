import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-3">{actions}</div>}
    </div>
  )
}

export function StatCard({ label, value, sub, color = 'blue' }: { label: string; value: string | number; sub?: string; color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'gray' }) {
  const colors = {
    blue:   'border-l-gov-700 bg-blue-50',
    green:  'border-l-cm-green bg-green-50',
    red:    'border-l-cm-red bg-red-50',
    yellow: 'border-l-cm-yellow bg-yellow-50',
    purple: 'border-l-purple-600 bg-purple-50',
    gray:   'border-l-gray-400 bg-gray-50',
  }
  const textColors = {
    blue:   'text-gov-700',
    green:  'text-cm-green',
    red:    'text-cm-red',
    yellow: 'text-yellow-700',
    purple: 'text-purple-700',
    gray:   'text-gray-600',
  }
  return (
    <div className={`bg-white rounded-xl border-l-4 ${colors[color]} p-5 shadow-sm`}>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${textColors[color]}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}
