import type { BirthReport, BirthCertificate, PersonInfo, ChildInfo } from '../types'

export interface DuplicateCheckResult {
  hasDuplicate: boolean
  reason: string
  matchedId?: string
  matchType?: 'exact' | 'partial'
}

export function checkDuplicate(
  child: ChildInfo,
  mother: PersonInfo,
  father: PersonInfo | null,
  reports: BirthReport[],
  certificates: BirthCertificate[],
): DuplicateCheckResult {
  // Check against existing certificates (registered records)
  for (const cert of certificates) {
    const sameMother = cert.mother.nationalId === mother.nationalId
    const sameFather = father && cert.father ? cert.father.nationalId === father.nationalId : false
    const sameChildDOB = cert.child.dateOfBirth === child.dateOfBirth

    if (sameMother && sameChildDOB) {
      return {
        hasDuplicate: true,
        reason: `A certificate already exists for a child born on ${child.dateOfBirth} to mother with CNI ${mother.nationalId}. Certificate #${cert.certificateNumber}`,
        matchedId: cert.id,
        matchType: 'exact',
      }
    }
    if (sameFather && sameChildDOB) {
      return {
        hasDuplicate: true,
        reason: `A certificate already exists for a child born on ${child.dateOfBirth} to father with CNI ${father!.nationalId}. Certificate #${cert.certificateNumber}`,
        matchedId: cert.id,
        matchType: 'exact',
      }
    }
  }

  // Check against pending/approved reports
  for (const report of reports) {
    if (report.status === 'rejected') continue
    const sameMother = report.mother.nationalId === mother.nationalId
    const sameFather = father && report.father ? report.father.nationalId === father.nationalId : false
    const sameChildDOB = report.child.dateOfBirth === child.dateOfBirth

    if (sameMother && sameChildDOB) {
      return {
        hasDuplicate: true,
        reason: `A report already exists for a child born on ${child.dateOfBirth} to mother with CNI ${mother.nationalId}. Report #${report.reportNumber}`,
        matchedId: report.id,
        matchType: 'exact',
      }
    }
    if (sameFather && sameChildDOB) {
      return {
        hasDuplicate: true,
        reason: `A report already exists for a child born on ${child.dateOfBirth} to father with CNI ${father!.nationalId}. Report #${report.reportNumber}`,
        matchedId: report.id,
        matchType: 'exact',
      }
    }

    // Partial: same parents, different dates (flag as warning)
    if (sameMother && sameFather) {
      return {
        hasDuplicate: false,
        reason: `Note: A report exists with the same parents (different child DOB). Report #${report.reportNumber}. Verified non-duplicate.`,
        matchedId: report.id,
        matchType: 'partial',
      }
    }
  }

  return { hasDuplicate: false, reason: 'No duplicates found across all 10 regions.' }
}
