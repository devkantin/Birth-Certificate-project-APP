import { format, parseISO } from 'date-fns'
import type { CameroonRegion } from '../types'
import { REGION_CODES } from '../data/cameroon'

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—'
  try { return format(parseISO(dateStr), 'dd MMMM yyyy') } catch { return dateStr }
}

export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '—'
  try { return format(parseISO(dateStr), 'dd MMM yyyy, HH:mm') } catch { return dateStr }
}

export function generateCertificateNumber(region: CameroonRegion, existingCount: number): string {
  const code = REGION_CODES[region]
  const year = new Date().getFullYear()
  const seq = (existingCount + 1).toString().padStart(6, '0')
  return `CMR/${code}/${year}/${seq}`
}

export function generateReportNumber(count: number): string {
  const year = new Date().getFullYear()
  const seq = count.toString().padStart(6, '0')
  return `CMR-RPT-${year}-${seq}`
}

export function generateOrderNumber(count: number): string {
  const year = new Date().getFullYear()
  return `CMR-CO-${year}-${count.toString().padStart(4, '0')}`
}

export function genderLabel(gender: 'male' | 'female'): string {
  return gender === 'male' ? 'Male / Masculin' : 'Female / Féminin'
}
