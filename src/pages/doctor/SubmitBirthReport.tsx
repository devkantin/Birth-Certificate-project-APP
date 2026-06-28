import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../store/useStore'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { StepIndicator } from '../../components/ui/StepIndicator'
import { checkDuplicate } from '../../utils/deduplication'
import { REGIONS, DISTRICTS, NATIONALITIES, OCCUPATIONS } from '../../data/cameroon'
import type { PersonInfo, ChildInfo, Witness, ReporterInfo } from '../../types'

const STEPS = ['Reporter', 'Child', 'Mother', 'Father', 'Witnesses', 'Review']

const regionOptions = REGIONS.map(r => ({ value: r, label: r }))
const nationalityOptions = NATIONALITIES.map(n => ({ value: n, label: n }))
const occupationOptions = OCCUPATIONS.map(o => ({ value: o, label: o }))

function districtOptions(region: string) {
  if (!region) return []
  return (DISTRICTS[region as keyof typeof DISTRICTS] ?? []).map(d => ({ value: d, label: d }))
}

function PersonForm({ title, data, onChange, prefix }: { title: string; data: PersonInfo; onChange: (d: PersonInfo) => void; prefix: string }) {
  const update = (field: keyof PersonInfo, value: string) => onChange({ ...data, [field]: value })
  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900 border-b pb-2">{title}</h3>
      <div className="grid grid-cols-2 gap-4">
        <Input label="First Name / Prénom" required value={data.firstName} onChange={e => update('firstName', e.target.value)} id={`${prefix}-fn`} />
        <Input label="Last Name / Nom de famille" required value={data.lastName} onChange={e => update('lastName', e.target.value)} id={`${prefix}-ln`} />
      </div>
      <Input label="CNI Number / Numéro de la Carte Nationale d'Identité" required value={data.nationalId} onChange={e => update('nationalId', e.target.value)} id={`${prefix}-cni`} hint="Format: CNI-XXX-YYYY-NNNNNN" />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Date of Birth / Date de naissance" required type="date" value={data.dateOfBirth} onChange={e => update('dateOfBirth', e.target.value)} id={`${prefix}-dob`} />
        <Select label="Nationality / Nationalité" required options={nationalityOptions} value={data.nationality} onChange={e => update('nationality', e.target.value)} id={`${prefix}-nat`} placeholder="Select nationality" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select label="Occupation / Profession" required options={occupationOptions} value={data.occupation} onChange={e => update('occupation', e.target.value)} id={`${prefix}-occ`} placeholder="Select occupation" />
        <Input label="Phone / Téléphone" required value={data.phone} onChange={e => update('phone', e.target.value)} id={`${prefix}-ph`} placeholder="+237 6XX XXX XXX" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select label="Region of Residence" required options={regionOptions} value={data.region} onChange={e => update('region', e.target.value)} id={`${prefix}-reg`} placeholder="Select region" />
        <Input label="Address / Adresse" required value={data.address} onChange={e => update('address', e.target.value)} id={`${prefix}-addr`} />
      </div>
    </div>
  )
}

const emptyPerson = (): PersonInfo => ({
  firstName: '', lastName: '', nationalId: '', dateOfBirth: '', nationality: 'Cameroonian',
  occupation: '', address: '', region: 'Centre', phone: '',
})

const emptyWitness = (): Witness => ({ firstName: '', lastName: '', nationalId: '', phone: '', address: '' })

export function SubmitBirthReport() {
  const { currentUser, reports, certificates, addReport, navigate } = useStore()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [fatherUnknown, setFatherUnknown] = useState(false)
  const [dupResult, setDupResult] = useState<ReturnType<typeof checkDuplicate> | null>(null)

  const [reporter] = useState<ReporterInfo>({
    type: currentUser?.role === 'hospital' ? 'hospital' : 'doctor',
    name: currentUser?.name ?? '',
    licenseNumber: currentUser?.licenseNumber ?? '',
    institutionName: currentUser?.institutionName ?? '',
    region: currentUser?.region ?? 'Centre',
    district: '',
    phone: '',
  })
  const [reporterDistrict, setReporterDistrict] = useState('')
  const [reporterPhone, setReporterPhone] = useState('')

  const [child, setChild] = useState<ChildInfo>({
    firstName: '', lastName: '', dateOfBirth: '', timeOfBirth: '', gender: 'male',
    placeOfBirth: '', region: currentUser?.region ?? 'Centre', district: '',
    weight: '', isMultipleBirth: false,
  })
  const [mother, setMother] = useState<PersonInfo>(emptyPerson())
  const [father, setFather] = useState<PersonInfo>(emptyPerson())
  const [witnesses, setWitnesses] = useState<[Witness, Witness]>([emptyWitness(), emptyWitness()])

  const updateWitness = (i: number, field: keyof Witness, value: string) => {
    const updated = [...witnesses] as [Witness, Witness]
    updated[i] = { ...updated[i], [field]: value }
    setWitnesses(updated)
  }

  const handleNext = () => {
    if (step === 2) {
      // Check duplicate before moving past mother step
      const result = checkDuplicate(child, mother, fatherUnknown ? null : father, reports, certificates)
      setDupResult(result)
      if (result.hasDuplicate) return // block
    }
    setStep(s => Math.min(s + 1, STEPS.length - 1))
  }

  const handleSubmit = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    const dupCheck = checkDuplicate(child, mother, fatherUnknown ? null : father, reports, certificates)
    const fullReporter: ReporterInfo = { ...reporter, district: reporterDistrict, phone: reporterPhone }
    addReport({
      reporter: fullReporter,
      child,
      mother,
      father: fatherUnknown ? null : father,
      witnesses,
      submittedByUserId: currentUser!.id,
      duplicateCheckPassed: !dupCheck.hasDuplicate,
    })
    toast.success('Birth report submitted successfully! / Rapport soumis avec succès!')
    setLoading(false)
    navigate('doctor-dashboard')
  }

  return (
    <Layout>
      <div className="p-8 max-w-3xl mx-auto">
        <PageHeader title="New Birth Report / Nouveau Rapport de Naissance" subtitle="Complete all 6 steps to submit" />

        <div className="mb-8 bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <StepIndicator steps={STEPS} current={step} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          {/* Step 0: Reporter */}
          {step === 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 border-b pb-2">Reporter Information / Informations du Déclarant</h3>
              <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                <div><p className="text-xs text-gray-500">Name / Nom</p><p className="font-semibold">{reporter.name}</p></div>
                <div><p className="text-xs text-gray-500">License N°</p><p className="font-semibold">{reporter.licenseNumber}</p></div>
                <div><p className="text-xs text-gray-500">Institution</p><p className="font-semibold">{reporter.institutionName}</p></div>
                <div><p className="text-xs text-gray-500">Region</p><p className="font-semibold">{reporter.region}</p></div>
              </div>
              <Select
                label="District of Practice"
                required
                options={districtOptions(reporter.region)}
                value={reporterDistrict}
                onChange={e => setReporterDistrict(e.target.value)}
                placeholder="Select district"
              />
              <Input label="Contact Phone / Téléphone" required value={reporterPhone} onChange={e => setReporterPhone(e.target.value)} placeholder="+237 2XX XXX XXX" />
            </div>
          )}

          {/* Step 1: Child */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 border-b pb-2">Child Information / Informations de l'Enfant</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="First Name / Prénom" required value={child.firstName} onChange={e => setChild(c => ({ ...c, firstName: e.target.value }))} />
                <Input label="Last Name / Nom de famille" required value={child.lastName} onChange={e => setChild(c => ({ ...c, lastName: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Date of Birth / Date de naissance" required type="date" value={child.dateOfBirth} onChange={e => setChild(c => ({ ...c, dateOfBirth: e.target.value }))} />
                <Input label="Time of Birth / Heure de naissance" required type="time" value={child.timeOfBirth} onChange={e => setChild(c => ({ ...c, timeOfBirth: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Select label="Gender / Sexe" required options={[{ value: 'male', label: 'Male / Masculin' }, { value: 'female', label: 'Female / Féminin' }]} value={child.gender} onChange={e => setChild(c => ({ ...c, gender: e.target.value as 'male' | 'female' }))} />
                <Input label="Weight (grams) / Poids (grammes)" type="number" value={child.weight} onChange={e => setChild(c => ({ ...c, weight: e.target.value }))} placeholder="e.g. 3200" />
              </div>
              <Input label="Place of Birth / Lieu de naissance" required value={child.placeOfBirth} onChange={e => setChild(c => ({ ...c, placeOfBirth: e.target.value }))} placeholder="Name of hospital/clinic/location" />
              <div className="grid grid-cols-2 gap-4">
                <Select label="Region of Birth / Région de naissance" required options={regionOptions} value={child.region} onChange={e => setChild(c => ({ ...c, region: e.target.value as typeof c.region, district: '' }))} placeholder="Select region" />
                <Select label="District" required options={districtOptions(child.region)} value={child.district} onChange={e => setChild(c => ({ ...c, district: e.target.value }))} placeholder="Select district" />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="multiple" checked={child.isMultipleBirth} onChange={e => setChild(c => ({ ...c, isMultipleBirth: e.target.checked }))} className="w-4 h-4" />
                <label htmlFor="multiple" className="text-sm text-gray-700">Multiple birth (twins, etc.) / Naissance multiple</label>
              </div>
              {child.isMultipleBirth && (
                <Input label="Birth order / Ordre de naissance" type="number" min={1} value={child.multipleBirthOrder?.toString() ?? ''} onChange={e => setChild(c => ({ ...c, multipleBirthOrder: parseInt(e.target.value) }))} />
              )}
            </div>
          )}

          {/* Step 2: Mother */}
          {step === 2 && (
            <PersonForm title="Mother's Information / Informations de la Mère" data={mother} onChange={setMother} prefix="mother" />
          )}

          {/* Step 3: Father */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <input type="checkbox" id="unknown" checked={fatherUnknown} onChange={e => setFatherUnknown(e.target.checked)} className="w-4 h-4" />
                <label htmlFor="unknown" className="text-sm text-amber-800 font-medium">Father unknown / Père inconnu</label>
              </div>
              {!fatherUnknown && (
                <PersonForm title="Father's Information / Informations du Père" data={father} onChange={setFather} prefix="father" />
              )}
            </div>
          )}

          {/* Step 4: Witnesses */}
          {step === 4 && (
            <div className="space-y-6">
              <p className="text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
                Two witnesses are required by Cameroonian law. / Deux témoins sont requis par la loi camerounaise.
              </p>
              {[0, 1].map(i => (
                <div key={i} className="space-y-3 border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-sm text-gray-900">Witness {i + 1} / Témoin {i + 1}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="First Name" required value={witnesses[i].firstName} onChange={e => updateWitness(i, 'firstName', e.target.value)} id={`w${i}-fn`} />
                    <Input label="Last Name" required value={witnesses[i].lastName} onChange={e => updateWitness(i, 'lastName', e.target.value)} id={`w${i}-ln`} />
                  </div>
                  <Input label="CNI Number" required value={witnesses[i].nationalId} onChange={e => updateWitness(i, 'nationalId', e.target.value)} id={`w${i}-cni`} />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Phone" required value={witnesses[i].phone} onChange={e => updateWitness(i, 'phone', e.target.value)} id={`w${i}-ph`} />
                    <Input label="Address" required value={witnesses[i].address} onChange={e => updateWitness(i, 'address', e.target.value)} id={`w${i}-addr`} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Step 5: Review */}
          {step === 5 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 border-b pb-2">Review & Submit / Vérification et Soumission</h3>

              {dupResult && !dupResult.hasDuplicate && (
                <div className={`flex items-start gap-2 p-3 rounded-lg text-sm ${dupResult.matchType === 'partial' ? 'bg-amber-50 border border-amber-200 text-amber-800' : 'bg-green-50 border border-green-200 text-green-800'}`}>
                  <Check size={16} className="mt-0.5" /> {dupResult.reason}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <p className="font-semibold text-gray-700">Child</p>
                  <p>{child.firstName} {child.lastName}</p>
                  <p className="text-gray-500">Born: {child.dateOfBirth} at {child.timeOfBirth}</p>
                  <p className="text-gray-500">{child.gender === 'male' ? 'Male' : 'Female'} · {child.weight}g</p>
                  <p className="text-gray-500">{child.placeOfBirth}, {child.district}</p>
                </div>
                <div className="space-y-2">
                  <p className="font-semibold text-gray-700">Mother</p>
                  <p>{mother.firstName} {mother.lastName}</p>
                  <p className="text-gray-500">CNI: {mother.nationalId}</p>
                  <p className="text-gray-500">{mother.phone}</p>
                </div>
                <div className="space-y-2">
                  <p className="font-semibold text-gray-700">Father</p>
                  {fatherUnknown ? <p className="text-gray-400 italic">Unknown / Inconnu</p> : (
                    <>
                      <p>{father.firstName} {father.lastName}</p>
                      <p className="text-gray-500">CNI: {father.nationalId}</p>
                    </>
                  )}
                </div>
                <div className="space-y-2">
                  <p className="font-semibold text-gray-700">Reporter</p>
                  <p>{reporter.name}</p>
                  <p className="text-gray-500">{reporter.institutionName}</p>
                  <p className="text-gray-500">{reporter.licenseNumber}</p>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                <AlertTriangle size={16} className="inline mr-2" />
                By submitting, you certify all information is accurate. False declarations are punishable by law. / En soumettant, vous certifiez l'exactitude des informations.
              </div>
            </div>
          )}

          {/* Duplicate block */}
          {dupResult?.hasDuplicate && (
            <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Duplicate Detected / Doublon détecté</p>
                <p>{dupResult.reason}</p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-6 pt-4 border-t border-gray-100">
            <Button variant="ghost" onClick={() => step === 0 ? navigate('doctor-dashboard') : setStep(s => s - 1)}>
              <ArrowLeft size={16} /> {step === 0 ? 'Cancel' : 'Back'}
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={handleNext} disabled={dupResult?.hasDuplicate}>
                Next <ArrowRight size={16} />
              </Button>
            ) : (
              <Button variant="secondary" onClick={handleSubmit} loading={loading}>
                <Check size={16} /> Submit Report / Soumettre
              </Button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
