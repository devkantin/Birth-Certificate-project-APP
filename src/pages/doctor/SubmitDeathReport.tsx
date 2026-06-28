import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { AlertTriangle, CheckCircle, ChevronLeft, Cross } from 'lucide-react'
import type { CameroonRegion, DeceasedInfo, Witness, ReporterInfo } from '../../types'
import { REGIONS } from '../../data/cameroon'

const emptyDeceased: DeceasedInfo = {
  firstName: '', lastName: '', nationalId: '', dateOfBirth: '',
  gender: 'male', nationality: 'Cameroonian', occupation: '',
  address: '', region: 'Centre', maritalStatus: 'single',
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

const inp = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cm-red/30 focus:border-cm-red transition'
const sel = inp + ' bg-white'

export function SubmitDeathReport() {
  const { currentUser, addDeathReport, navigate } = useStore()
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [reportNum, setReportNum] = useState('')

  const [deceased, setDeceased] = useState<DeceasedInfo>(emptyDeceased)
  const [dateOfDeath, setDateOfDeath] = useState('')
  const [timeOfDeath, setTimeOfDeath] = useState('')
  const [placeOfDeath, setPlaceOfDeath] = useState('')
  const [causeOfDeath, setCauseOfDeath] = useState('')
  const [mannerOfDeath, setMannerOfDeath] = useState<'natural' | 'accident' | 'homicide' | 'suicide' | 'undetermined'>('natural')
  const [informant, setInformant] = useState({ name: '', relationship: '', nationalId: '', phone: '', address: '' })
  const [witness1, setWitness1] = useState<Witness>(emptyWitness)
  const [witness2, setWitness2] = useState<Witness>(emptyWitness)

  if (!currentUser) return null

  const reporter: ReporterInfo = {
    type: currentUser.role === 'hospital' ? 'hospital' : 'doctor',
    name: currentUser.name,
    licenseNumber: currentUser.licenseNumber ?? '',
    institutionName: currentUser.institutionName ?? '',
    region: (currentUser.region ?? 'Centre') as CameroonRegion,
    district: '',
    phone: '',
  }

  const handleSubmit = () => {
    const report = addDeathReport({
      deceased,
      dateOfDeath,
      timeOfDeath,
      placeOfDeath,
      causeOfDeath,
      mannerOfDeath,
      informant,
      reporter,
      witnesses: [witness1, witness2] as [Witness, Witness],
      submittedByUserId: currentUser.id,
      region: currentUser.region ?? 'Centre' as CameroonRegion,
    })
    setReportNum(report.reportNumber)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <Layout>
        <div className="p-8 max-w-xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-cm-green" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Death Report Submitted</h2>
            <p className="text-sm text-gray-500 mb-4">Your report has been transmitted to the regional administrator for verification.</p>
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <p className="text-xs text-gray-500 mb-1">Report Number</p>
              <p className="font-mono font-bold text-lg text-gray-900">{reportNum}</p>
            </div>
            <Button onClick={() => navigate('doctor-dashboard')}>Return to Dashboard</Button>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-8 max-w-3xl mx-auto">
        <PageHeader
          title="Submit Death Report / Déclaration de Décès"
          subtitle="Complete all sections. The report will be reviewed by the regional administrator."
          actions={
            <Button variant="ghost" onClick={() => navigate('doctor-dashboard')}>
              <ChevronLeft size={16} /> Back
            </Button>
          }
        />

        {/* Step indicators */}
        <div className="flex gap-2 mb-6">
          {['Deceased Info', 'Death Details', 'Informant & Witnesses'].map((s, i) => (
            <div key={s} className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold text-center cursor-pointer transition ${step === i + 1 ? 'bg-cm-red text-white' : step > i + 1 ? 'bg-green-100 text-cm-green' : 'bg-gray-100 text-gray-400'}`} onClick={() => step > i + 1 && setStep(i + 1)}>
              {i + 1}. {s}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">

          {/* Step 1: Deceased Info */}
          {step === 1 && (
            <>
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <Cross size={18} className="text-cm-red" />
                <h3 className="font-semibold text-gray-900">Deceased Person Information</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="First Name *">
                  <input className={inp} value={deceased.firstName} onChange={e => setDeceased(p => ({ ...p, firstName: e.target.value }))} />
                </Field>
                <Field label="Last Name *">
                  <input className={inp} value={deceased.lastName} onChange={e => setDeceased(p => ({ ...p, lastName: e.target.value }))} />
                </Field>
                <Field label="National ID (CNI)">
                  <input className={inp} value={deceased.nationalId} onChange={e => setDeceased(p => ({ ...p, nationalId: e.target.value }))} />
                </Field>
                <Field label="Date of Birth *">
                  <input type="date" className={inp} value={deceased.dateOfBirth} onChange={e => setDeceased(p => ({ ...p, dateOfBirth: e.target.value }))} />
                </Field>
                <Field label="Gender *">
                  <select className={sel} value={deceased.gender} onChange={e => setDeceased(p => ({ ...p, gender: e.target.value as 'male' | 'female' }))}>
                    <option value="male">Male / Masculin</option>
                    <option value="female">Female / Féminin</option>
                  </select>
                </Field>
                <Field label="Marital Status">
                  <select className={sel} value={deceased.maritalStatus} onChange={e => setDeceased(p => ({ ...p, maritalStatus: e.target.value as DeceasedInfo['maritalStatus'] }))}>
                    <option value="single">Single / Célibataire</option>
                    <option value="married">Married / Marié(e)</option>
                    <option value="widowed">Widowed / Veuf/Veuve</option>
                    <option value="divorced">Divorced / Divorcé(e)</option>
                  </select>
                </Field>
                <Field label="Nationality">
                  <input className={inp} value={deceased.nationality} onChange={e => setDeceased(p => ({ ...p, nationality: e.target.value }))} />
                </Field>
                <Field label="Occupation">
                  <input className={inp} value={deceased.occupation} onChange={e => setDeceased(p => ({ ...p, occupation: e.target.value }))} />
                </Field>
                <Field label="Region of Residence">
                  <select className={sel} value={deceased.region} onChange={e => setDeceased(p => ({ ...p, region: e.target.value as CameroonRegion }))}>
                    {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </Field>
                <Field label="Address">
                  <input className={inp} value={deceased.address} onChange={e => setDeceased(p => ({ ...p, address: e.target.value }))} />
                </Field>
              </div>
              <div className="flex justify-end pt-2">
                <Button onClick={() => setStep(2)} disabled={!deceased.firstName || !deceased.lastName || !deceased.dateOfBirth}>
                  Next: Death Details →
                </Button>
              </div>
            </>
          )}

          {/* Step 2: Death Details */}
          {step === 2 && (
            <>
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <AlertTriangle size={18} className="text-amber-500" />
                <h3 className="font-semibold text-gray-900">Death Circumstances</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Date of Death *">
                  <input type="date" className={inp} value={dateOfDeath} onChange={e => setDateOfDeath(e.target.value)} />
                </Field>
                <Field label="Time of Death *">
                  <input type="time" className={inp} value={timeOfDeath} onChange={e => setTimeOfDeath(e.target.value)} />
                </Field>
                <Field label="Place of Death *">
                  <input className={inp} placeholder="Hospital, home, etc." value={placeOfDeath} onChange={e => setPlaceOfDeath(e.target.value)} />
                </Field>
                <Field label="Manner of Death *">
                  <select className={sel} value={mannerOfDeath} onChange={e => setMannerOfDeath(e.target.value as typeof mannerOfDeath)}>
                    <option value="natural">Natural</option>
                    <option value="accident">Accident</option>
                    <option value="homicide">Homicide</option>
                    <option value="suicide">Suicide</option>
                    <option value="undetermined">Undetermined</option>
                  </select>
                </Field>
              </div>
              <Field label="Cause of Death (Medical) *">
                <textarea className={inp} rows={3} placeholder="e.g., Cardiac arrest due to coronary artery disease" value={causeOfDeath} onChange={e => setCauseOfDeath(e.target.value)} />
              </Field>

              {mannerOfDeath !== 'natural' && (
                <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-amber-800">Non-natural death — Additional notice</p>
                    <p className="text-xs text-amber-700 mt-0.5">This report will be flagged for review by the judiciary. Ensure you have completed all required legal notifications.</p>
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(1)}><ChevronLeft size={16} /> Back</Button>
                <Button onClick={() => setStep(3)} disabled={!dateOfDeath || !timeOfDeath || !placeOfDeath || !causeOfDeath}>
                  Next: Informant & Witnesses →
                </Button>
              </div>
            </>
          )}

          {/* Step 3: Informant & Witnesses */}
          {step === 3 && (
            <>
              <div className="pb-2 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Informant (Next of Kin)</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Full Name *">
                  <input className={inp} value={informant.name} onChange={e => setInformant(p => ({ ...p, name: e.target.value }))} />
                </Field>
                <Field label="Relationship to Deceased *">
                  <input className={inp} placeholder="Son, daughter, spouse…" value={informant.relationship} onChange={e => setInformant(p => ({ ...p, relationship: e.target.value }))} />
                </Field>
                <Field label="National ID">
                  <input className={inp} value={informant.nationalId} onChange={e => setInformant(p => ({ ...p, nationalId: e.target.value }))} />
                </Field>
                <Field label="Phone">
                  <input className={inp} value={informant.phone} onChange={e => setInformant(p => ({ ...p, phone: e.target.value }))} />
                </Field>
                <div className="col-span-2">
                  <Field label="Address">
                    <input className={inp} value={informant.address} onChange={e => setInformant(p => ({ ...p, address: e.target.value }))} />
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

              {/* Reporter info */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <p className="text-xs font-bold text-gov-700 uppercase tracking-wide mb-1">Certifying Reporter</p>
                <p className="text-sm font-semibold text-gray-900">{currentUser.name}</p>
                <div className="flex gap-2 mt-1">
                  <Badge variant="blue">{currentUser.role}</Badge>
                  {currentUser.region && <Badge variant="gray">{currentUser.region}</Badge>}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(2)}><ChevronLeft size={16} /> Back</Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!informant.name || !informant.relationship || !witness1.firstName || !witness2.firstName}
                >
                  Submit Death Report
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  )
}
