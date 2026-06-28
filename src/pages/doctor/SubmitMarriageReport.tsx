import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Heart, CheckCircle, ChevronLeft, Users } from 'lucide-react'
import type { CameroonRegion, SpouseInfo, Witness } from '../../types'
import { REGIONS } from '../../data/cameroon'

const emptySpouse: SpouseInfo = {
  firstName: '', lastName: '', nationalId: '', dateOfBirth: '',
  nationality: 'Cameroonian', occupation: '', address: '',
  region: 'Centre', phone: '', maritalStatusBefore: 'single',
  fatherName: '', motherName: '',
}
const emptyWitness: Witness = { firstName: '', lastName: '', nationalId: '', phone: '', address: '' }

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      {children}
    </div>
  )
}

const inp = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400/30 focus:border-pink-400 transition'
const sel = inp + ' bg-white'

function SpouseSection({ title, spouse, onChange }: { title: string; spouse: SpouseInfo; onChange: (s: SpouseInfo) => void }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">{title}</p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="First Name *"><input className={inp} value={spouse.firstName} onChange={e => onChange({ ...spouse, firstName: e.target.value })} /></Field>
        <Field label="Last Name *"><input className={inp} value={spouse.lastName} onChange={e => onChange({ ...spouse, lastName: e.target.value })} /></Field>
        <Field label="National ID *"><input className={inp} value={spouse.nationalId} onChange={e => onChange({ ...spouse, nationalId: e.target.value })} /></Field>
        <Field label="Date of Birth *"><input type="date" className={inp} value={spouse.dateOfBirth} onChange={e => onChange({ ...spouse, dateOfBirth: e.target.value })} /></Field>
        <Field label="Nationality"><input className={inp} value={spouse.nationality} onChange={e => onChange({ ...spouse, nationality: e.target.value })} /></Field>
        <Field label="Occupation"><input className={inp} value={spouse.occupation} onChange={e => onChange({ ...spouse, occupation: e.target.value })} /></Field>
        <Field label="Region">
          <select className={sel} value={spouse.region} onChange={e => onChange({ ...spouse, region: e.target.value as CameroonRegion })}>
            {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Phone"><input className={inp} value={spouse.phone} onChange={e => onChange({ ...spouse, phone: e.target.value })} /></Field>
        <Field label="Marital Status Before">
          <select className={sel} value={spouse.maritalStatusBefore} onChange={e => onChange({ ...spouse, maritalStatusBefore: e.target.value as SpouseInfo['maritalStatusBefore'] })}>
            <option value="single">Single / Célibataire</option>
            <option value="divorced">Divorced / Divorcé(e)</option>
            <option value="widowed">Widowed / Veuf/Veuve</option>
          </select>
        </Field>
        <Field label="Address"><input className={inp} value={spouse.address} onChange={e => onChange({ ...spouse, address: e.target.value })} /></Field>
        <Field label="Father's Full Name"><input className={inp} value={spouse.fatherName} onChange={e => onChange({ ...spouse, fatherName: e.target.value })} /></Field>
        <Field label="Mother's Full Name"><input className={inp} value={spouse.motherName} onChange={e => onChange({ ...spouse, motherName: e.target.value })} /></Field>
      </div>
    </div>
  )
}

export function SubmitMarriageReport() {
  const { currentUser, addMarriageReport, updateMarriageReportStatus, registerMarriageCertificate, navigate } = useStore()
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [reportNum, setReportNum] = useState('')
  const [certNum, setCertNum] = useState('')

  const isAdmin = currentUser?.role === 'admin'
  const backView = isAdmin ? 'admin-dashboard' : 'judge-dashboard'

  const [spouse1, setSpouse1] = useState<SpouseInfo>(emptySpouse)
  const [spouse2, setSpouse2] = useState<SpouseInfo>(emptySpouse)
  const [dateOfMarriage, setDateOfMarriage] = useState('')
  const [placeOfMarriage, setPlaceOfMarriage] = useState('')
  const [typeOfMarriage, setTypeOfMarriage] = useState<'civil' | 'customary' | 'religious'>('civil')
  const [officiantName, setOfficiantName] = useState('')
  const [officiantTitle, setOfficiantTitle] = useState('')
  const [witness1, setWitness1] = useState<Witness>(emptyWitness)
  const [witness2, setWitness2] = useState<Witness>(emptyWitness)
  const [region, setRegion] = useState<CameroonRegion>((currentUser?.region ?? 'Centre') as CameroonRegion)

  if (!currentUser) return null

  const handleSubmit = () => {
    const report = addMarriageReport({
      spouse1, spouse2, dateOfMarriage, placeOfMarriage,
      typeOfMarriage, officiantName, officiantTitle,
      witnesses: [witness1, witness2] as [Witness, Witness],
      submittedByUserId: currentUser.id,
      region,
    })
    setReportNum(report.reportNumber)

    // Admin is both submitter and reviewer — auto-approve and issue certificate immediately
    if (isAdmin) {
      updateMarriageReportStatus(report.id, 'approved', 'Registered directly by Officier d\'État Civil.')
      const cert = registerMarriageCertificate(report.id)
      if (cert) setCertNum(cert.certificateNumber)
    }

    setSubmitted(true)
  }

  if (submitted) {
    return (
      <Layout>
        <div className="p-8 max-w-xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-pink-50 flex items-center justify-center mx-auto mb-4">
              <Heart size={32} className="text-pink-500" />
            </div>

            {isAdmin ? (
              <>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Marriage Certificate Issued</h2>
                <p className="text-sm text-gray-500 mb-4">The marriage has been registered and a certificate issued immediately as you are the Officier d'État Civil.</p>
                <div className="bg-gray-50 rounded-xl p-4 mb-3">
                  <p className="text-xs text-gray-500 mb-1">Report Number</p>
                  <p className="font-mono font-bold text-gray-900">{reportNum}</p>
                </div>
                {certNum && (
                  <div className="bg-pink-50 border border-pink-100 rounded-xl p-4 mb-4">
                    <p className="text-xs text-pink-600 mb-1">Certificate Number (On Chain)</p>
                    <p className="font-mono font-bold text-lg text-gray-900">{certNum}</p>
                  </div>
                )}
                <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl p-3 mb-6">
                  <CheckCircle size={18} className="text-cm-green shrink-0" />
                  <p className="text-xs text-green-700">This certificate is permanently recorded on the civil registry hash chain and cannot be altered without a court order.</p>
                </div>
                <div className="flex gap-3 justify-center">
                  <Button variant="outline" onClick={() => navigate('review-marriage-report')}>View Certificate</Button>
                  <Button onClick={() => navigate('admin-dashboard')}>Return to Dashboard</Button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Marriage Report Submitted</h2>
                <p className="text-sm text-gray-500 mb-4">Your report has been transmitted to the regional administrator for verification.</p>
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                  <p className="text-xs text-gray-500 mb-1">Report Number</p>
                  <p className="font-mono font-bold text-lg text-gray-900">{reportNum}</p>
                </div>
                <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl p-3 mb-4">
                  <CheckCircle size={18} className="text-cm-green shrink-0" />
                  <p className="text-xs text-green-700">Upon approval by the administrator, an immutable marriage certificate will be issued and permanently recorded on the civil registry chain.</p>
                </div>
                <Button onClick={() => navigate('judge-dashboard')}>Return to Dashboard</Button>
              </>
            )}
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-8 max-w-3xl mx-auto">
        <PageHeader
          title={isAdmin ? 'New Marriage Registration / Enregistrement de Mariage' : 'Submit Marriage Report / Acte de Mariage'}
          subtitle={isAdmin
            ? "As Officier d'État Civil, you can register marriages directly. The certificate will be issued immediately upon submission."
            : 'Complete all sections. This report will be reviewed by the regional civil registry administrator.'}
          actions={
            <Button variant="ghost" onClick={() => navigate(backView)}>
              <ChevronLeft size={16} /> Back
            </Button>
          }
        />

        <div className="flex gap-2 mb-6">
          {['Spouse 1', 'Spouse 2', 'Ceremony & Witnesses'].map((s, i) => (
            <div key={s} className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold text-center cursor-pointer transition ${step === i + 1 ? 'bg-pink-500 text-white' : step > i + 1 ? 'bg-green-100 text-cm-green' : 'bg-gray-100 text-gray-400'}`} onClick={() => step > i + 1 && setStep(i + 1)}>
              {i + 1}. {s}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">

          {step === 1 && (
            <>
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <Users size={18} className="text-pink-500" />
                <h3 className="font-semibold text-gray-900">First Spouse / Premier Époux</h3>
              </div>
              <SpouseSection title="Spouse 1" spouse={spouse1} onChange={setSpouse1} />
              <div className="flex justify-end pt-2">
                <Button onClick={() => setStep(2)} disabled={!spouse1.firstName || !spouse1.lastName || !spouse1.nationalId || !spouse1.dateOfBirth}>
                  Next: Spouse 2 →
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <Users size={18} className="text-pink-500" />
                <h3 className="font-semibold text-gray-900">Second Spouse / Deuxième Époux</h3>
              </div>
              <SpouseSection title="Spouse 2" spouse={spouse2} onChange={setSpouse2} />
              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(1)}><ChevronLeft size={16} /> Back</Button>
                <Button onClick={() => setStep(3)} disabled={!spouse2.firstName || !spouse2.lastName || !spouse2.nationalId || !spouse2.dateOfBirth}>
                  Next: Ceremony →
                </Button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <Heart size={18} className="text-pink-500" />
                <h3 className="font-semibold text-gray-900">Ceremony Details & Witnesses</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Date of Marriage *">
                  <input type="date" className={inp} value={dateOfMarriage} onChange={e => setDateOfMarriage(e.target.value)} />
                </Field>
                <Field label="Type of Marriage *">
                  <select className={sel} value={typeOfMarriage} onChange={e => setTypeOfMarriage(e.target.value as typeof typeOfMarriage)}>
                    <option value="civil">Civil</option>
                    <option value="customary">Customary / Coutumier</option>
                    <option value="religious">Religious / Religieux</option>
                  </select>
                </Field>
                <div className="col-span-2">
                  <Field label="Place of Marriage *">
                    <input className={inp} placeholder="Town hall, courthouse, church…" value={placeOfMarriage} onChange={e => setPlaceOfMarriage(e.target.value)} />
                  </Field>
                </div>
                <Field label="Region (Civil Registry)">
                  <select className={sel} value={region} onChange={e => setRegion(e.target.value as CameroonRegion)}>
                    {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </Field>
                <Field label="Officiant Name *">
                  <input className={inp} value={officiantName} onChange={e => setOfficiantName(e.target.value)} />
                </Field>
                <div className="col-span-2">
                  <Field label="Officiant Title *">
                    <input className={inp} placeholder="Magistrate, Mayor, Officier de l'État Civil…" value={officiantTitle} onChange={e => setOfficiantTitle(e.target.value)} />
                  </Field>
                </div>
              </div>

              <div className="pt-2 pb-2 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Witnesses (2 required)</h3>
              </div>
              {([{ w: witness1, setW: setWitness1, label: 'Witness 1' }, { w: witness2, setW: setWitness2, label: 'Witness 2' }] as const).map(({ w, setW, label }) => (
                <div key={label} className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">{label}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="First Name"><input className={inp} value={w.firstName} onChange={e => setW(p => ({ ...p, firstName: e.target.value }))} /></Field>
                    <Field label="Last Name"><input className={inp} value={w.lastName} onChange={e => setW(p => ({ ...p, lastName: e.target.value }))} /></Field>
                    <Field label="National ID"><input className={inp} value={w.nationalId} onChange={e => setW(p => ({ ...p, nationalId: e.target.value }))} /></Field>
                    <Field label="Phone"><input className={inp} value={w.phone} onChange={e => setW(p => ({ ...p, phone: e.target.value }))} /></Field>
                  </div>
                </div>
              ))}

              <div className="bg-pink-50 border border-pink-100 rounded-xl p-4">
                <p className="text-xs font-bold text-pink-700 uppercase tracking-wide mb-1">Submitting Official</p>
                <p className="text-sm font-semibold text-gray-900">{currentUser.name}</p>
                <Badge variant="blue">{currentUser.role}</Badge>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(2)}><ChevronLeft size={16} /> Back</Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!dateOfMarriage || !placeOfMarriage || !officiantName || !officiantTitle || !witness1.firstName || !witness2.firstName}
                >
                  Submit Marriage Report
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  )
}
