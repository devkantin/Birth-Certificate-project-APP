import type { ReactNode } from 'react'
import type { ReportStatus } from '../../types'

interface BadgeProps {
  children: ReactNode
  variant?: 'blue' | 'green' | 'red' | 'yellow' | 'gray' | 'purple'
}

const variants = {
  blue:   'bg-blue-100 text-blue-800',
  green:  'bg-green-100 text-green-800',
  red:    'bg-red-100 text-red-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  gray:   'bg-gray-100 text-gray-700',
  purple: 'bg-purple-100 text-purple-800',
}

export function Badge({ children, variant = 'gray' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: ReportStatus | 'active' | 'amended' }) {
  const map: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    pending:      { label: 'Pending Review', variant: 'yellow' },
    under_review: { label: 'Under Review', variant: 'blue' },
    approved:     { label: 'Approved', variant: 'green' },
    rejected:     { label: 'Rejected', variant: 'red' },
    registered:   { label: 'Registered', variant: 'purple' },
    active:       { label: 'Active', variant: 'green' },
    amended:      { label: 'Amended', variant: 'blue' },
  }
  const { label, variant } = map[status] ?? { label: status, variant: 'gray' as const }
  return <Badge variant={variant}>{label}</Badge>
}
