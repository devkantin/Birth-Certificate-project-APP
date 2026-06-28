import { useState } from 'react'
import { ArrowLeft, Plus, Trash2, Scale, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { COURTS } from '../../data/cameroon'
import type { AuthorizedChange, CameroonRegion } from '../../types'

const REGIONS_FOR_COURTS = Object.keys(COURTS) as Array<keyof typeof COURTS>

const AMENDABLE_FIELDS = [
  { value: 'child.firstName', label: "Child's First Name" },
  { value: 'child.lastName', label: "Child's Last Name" },
  { value: 'child.dateOfBirth', label: "Child's Date of Birth" },
  { value: 'child.gender', label: "Child's Gender" },
  { value: 'child.placeOfBirth', label: "Place of Birth" },
  { value: 'mother.firstName', label: "Mother's First Name" },
  { value: 'mother.lastName', label: "Mother's Last Name" },
  { value: 'mother.nationalId', label: "Mother's CNI" },
  { value: 'father.firstName', label: "Father's First Name" },
  { value: 'father.lastName', label: "Father's Last Name" },
  { value: 'father.nationalId', label: "Father's CNI" },
]

export function IssueCourtOrder() {
  const { currentUser, certificates, addCourtOrder, navigate } = useStore()
  const [loading, setLoading] = useState(false)

  const [certNumber, setCertNumber] = useState('')
  const [caseNumber, setCaseNumber] = useState('')
  const [courtRegion, setCourtRegion] = useState<CameroonRegion>(currentUser?.region ?? 'Centre')
  const [court, setCourt] = useState('')
  const [issuedDate, setIssuedDate] = useState(new Date().toISOString().split('T')[0])
  const [reason, setReason] = useState('')
  const [changes, setChanges] = useState<AuthorizedChange[]>([
    { field: '', fieldLabel: '', currentValue: '', newValue: '' },
  ])

  const cert = certificates.find(c => c.certificateNumber.toLowerCase() === certNumber.trim().toLowerCase())

  const courtOptions = COURTS[courtRegion as keyof typeof COURTS]?.map(c => ({ value: c, label: c })) ?? []
  const regionCourtOptions = REGIONS_FOR_COURTS.map(r => ({ value: r, label: r }))

  const updateChange = (i: number, field: keyof AuthorizedChange, value: string) => {
    setChanges(prev => {
      const updated = [...prev]
      updated[i] = { ...updated[i], [field]: value }
      if (field === 'field') {
        const found = AMENDABLE_FIELDS.find(f => f.value === value)
        updated[i].fieldLabel = found?.label ?? value
      }
      return updated
    })
  }

  const handleSubmit = async () => {
    if (!cert) { toast.error('Certificate not found.'); return }
    if (!caseNumber.trim()) { toast.error('Case number required.'); return }
    if (!court) { toast.error('Please select the issuing court.'); return }
    if (!reason.trim()) { toast.error('Reason for amendment required.'); return }
    if (changes.some(c => !c.field || !c.newValue)) { toast.error('All authorized changes must be complete.'); return }

    setLoading(true)
    await new Promise(r => setTimeout(r, 700))

    addCourtOrder({
      caseNumber,
      court,
      judgeName: currentUser!.name,
      judgeId: currentUser!.id,
      certificateId: cert.id,
      certificateNumber: cert.certificateNumber,
      issuedDate,
      reason,
      authorizedChanges: changes,
    })

    toast.success('Court order issued successfully!')
    setLoading(false)
    navigate('judge-dashboard')
  }

  return (
    <Layout>
      <div className="p-8 max-w-3xl mx-auto">
        <PageHeader
          title="Issue Court Order / Émettre une Ordonnance"
          subtitle="Authorizing amendment to an immutable birth certificate"
          actions={
            <Button variant="ghost" onClick={() => navigate('judge-dashboard')}>
              <ArrowLeft size={16} /> Back
            </Button>
          }
        />

        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
          <div className="text-sm text-amber-800">
            <p className="font-semibold">Judicial Authority Required / Autorité judiciaire requise</p>
            <p className="text-xs mt-1">This court order will permanently authorize an amendment to an immutable birth certificate. The original data will be preserved in the audit chain.</p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Court Order Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
            <h3 className="font-semibold text-gray-900">Court Information / Informations du tribunal</h3>

            <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-3 text-sm">
              <div>
                <p className="text-xs text-gray-400">Issuing Judge</p>
                <p className="font-semibold">{currentUser?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Court (current assignment)</p>
                <p className="font-semibold">{currentUser?.court}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Court Region"
                required
                options={regionCourtOptions}
                value={courtRegion}
                onChange={e => { setCourtRegion(e.target.value as CameroonRegion); setCourt('') }}
                placeholder="Select region"
              />
              <Select
                label="Issuing Court / Tribunal émetteur"
                required
                options={courtOptions}
                value={court}
                onChange={e => setCourt(e.target.value)}
                placeholder="Select court"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Case Number / Numéro d'affaire"
                required
                value={caseNumber}
                onChange={e => setCaseNumber(e.target.value)}
                placeholder="e.g. CA/CTR/2026/089"
              />
              <Input
                label="Order Date / Date de l'ordonnance"
                required
                type="date"
                value={issuedDate}
                onChange={e => setIssuedDate(e.target.value)}
              />
            </div>
          </div>

          {/* Certificate lookup */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
            <h3 className="font-semibold text-gray-900">Certificate to Amend / Acte à modifier</h3>
            <Input
              label="Certificate Number / Numéro de l'acte"
              required
              value={certNumber}
              onChange={e => setCertNumber(e.target.value)}
              placeholder="e.g. CMR/LIT/2025/000089"
              hint="Enter the full certificate number to look it up"
            />
            {certNumber && !cert && (
              <p className="text-sm text-cm-red">Certificate not found. Please verify the number.</p>
            )}
            {cert && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm">
                <p className="font-semibold text-cm-green mb-2">Certificate found / Acte trouvé</p>
                <div className="grid grid-cols-2 gap-2 text-gray-700">
                  <div><span className="text-gray-400 text-xs">Child:</span> {cert.child.firstName} {cert.child.lastName}</div>
                  <div><span className="text-gray-400 text-xs">DOB:</span> {cert.child.dateOfBirth}</div>
                  <div><span className="text-gray-400 text-xs">Mother:</span> {cert.mother.firstName} {cert.mother.lastName}</div>
                  <div><span className="text-gray-400 text-xs">Region:</span> {cert.region}</div>
                  <div className="col-span-2"><span className="text-gray-400 text-xs">Hash:</span> <span className="font-mono text-xs">{cert.hash.substring(0, 32)}…</span></div>
                </div>
                {cert.amendments.length > 0 && (
                  <p className="text-xs text-amber-700 mt-2">⚠ This certificate has been amended {cert.amendments.length} time(s) previously.</p>
                )}
              </div>
            )}
          </div>

          {/* Authorized changes */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Authorized Changes / Modifications autorisées</h3>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setChanges(prev => [...prev, { field: '', fieldLabel: '', currentValue: '', newValue: '' }])}
              >
                <Plus size={14} /> Add Field
              </Button>
            </div>

            {changes.map((change, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Change {i + 1}</p>
                  {changes.length > 1 && (
                    <button
                      onClick={() => setChanges(prev => prev.filter((_, j) => j !== i))}
                      className="text-gray-400 hover:text-cm-red transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <Select
                  label="Field to Change / Champ à modifier"
                  required
                  options={AMENDABLE_FIELDS}
                  value={change.field}
                  onChange={e => updateChange(i, 'field', e.target.value)}
                  placeholder="Select field"
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Current Value / Valeur actuelle"
                    required
                    value={change.currentValue}
                    onChange={e => updateChange(i, 'currentValue', e.target.value)}
                    placeholder="As it appears on certificate"
                  />
                  <Input
                    label="New Value / Nouvelle valeur"
                    required
                    value={change.newValue}
                    onChange={e => updateChange(i, 'newValue', e.target.value)}
                    placeholder="Corrected value"
                  />
                </div>
              </div>
            ))}

            <Textarea
              label="Reason for Amendment / Motif de modification"
              required
              rows={3}
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Legal basis and reason for this court-ordered amendment…"
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => navigate('judge-dashboard')}>Cancel</Button>
            <Button onClick={handleSubmit} loading={loading} disabled={!cert}>
              <Scale size={16} /> Issue Court Order / Émettre l'Ordonnance
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  )
}
