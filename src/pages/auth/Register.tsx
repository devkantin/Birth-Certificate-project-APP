import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, UserPlus, CheckCircle, AlertCircle } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { REGIONS, COURTS } from '../../data/cameroon'
import type { CameroonRegion, UserRole } from '../../types'

type Step = 'role' | 'details' | 'success'

const ROLE_OPTIONS = [
  {
    role: 'doctor' as UserRole,
    label: 'Médecin / Doctor',
    desc: 'Licensed medical doctor who delivers births',
    icon: '👨‍⚕️',
    color: 'border-blue-200 bg-blue-50 hover:bg-blue-100',
    activeColor: 'border-blue-500 bg-blue-100 ring-2 ring-blue-400',
  },
  {
    role: 'hospital' as UserRole,
    label: 'Hôpital / Hospital',
    desc: 'Accredited health facility or clinic',
    icon: '🏥',
    color: 'border-purple-200 bg-purple-50 hover:bg-purple-100',
    activeColor: 'border-purple-500 bg-purple-100 ring-2 ring-purple-400',
  },
  {
    role: 'judge' as UserRole,
    label: 'Magistrat / Judge',
    desc: 'Judicial officer authorized to issue court orders',
    icon: '⚖️',
    color: 'border-red-200 bg-red-50 hover:bg-red-100',
    activeColor: 'border-red-500 bg-red-100 ring-2 ring-red-400',
  },
]

export function Register() {
  const { navigate, registerUser } = useStore()
  const [step, setStep] = useState<Step>('role')
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    username: '',
    password: '',
    confirmPassword: '',
    region: '' as CameroonRegion | '',
    licenseNumber: '',
    institutionName: '',
    court: '',
  })

  const set = (k: keyof typeof form, v: string) => setForm(prev => ({ ...prev, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    if (!form.region) { setError('Please select your region.'); return }
    if ((selectedRole === 'doctor' || selectedRole === 'hospital') && !form.licenseNumber && !form.institutionName) {
      setError('Please provide your license number or institution name.')
      return
    }

    setLoading(true)
    await new Promise(r => setTimeout(r, 700))

    const result = registerUser({
      name: form.name.trim(),
      username: form.username.trim(),
      password: form.password,
      role: selectedRole!,
      region: form.region as CameroonRegion,
      licenseNumber: form.licenseNumber.trim() || undefined,
      institutionName: form.institutionName.trim() || undefined,
      court: form.court.trim() || undefined,
    })

    setLoading(false)
    if (result.ok) {
      setStep('success')
    } else {
      setError(result.reason ?? 'Registration failed. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2447] to-[#1a3a6b] flex flex-col">
      <div className="flex h-1.5">
        <div className="flex-1 bg-cm-green" /><div className="flex-1 bg-cm-red" /><div className="flex-1 bg-cm-yellow" />
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-[#0f2447] px-8 py-6 text-white">
              <button onClick={() => navigate('login')} className="flex items-center gap-2 text-white/60 hover:text-white text-sm mb-4 transition-colors">
                <ArrowLeft size={15} /> Back to Login
              </button>
              <div className="flex items-center gap-3">
                <span className="text-3xl">🇨🇲</span>
                <div>
                  <h1 className="text-xl font-bold">Créer un compte / Create Account</h1>
                  <p className="text-xs text-white/60 mt-0.5">BUNEC — Bureau National de l'État Civil</p>
                </div>
              </div>

              {/* Step indicator */}
              <div className="flex items-center gap-2 mt-5">
                {(['role', 'details'] as Step[]).map((s, i) => (
                  <div key={s} className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      step === s ? 'bg-cm-yellow text-gray-900' :
                      (step === 'details' && s === 'role') || step === 'success' ? 'bg-cm-green text-white' :
                      'bg-white/20 text-white/60'
                    }`}>
                      {(step === 'details' && s === 'role') || step === 'success' ? '✓' : i + 1}
                    </div>
                    <span className={`text-xs ${step === s ? 'text-white font-medium' : 'text-white/50'}`}>
                      {s === 'role' ? 'Role' : 'Details'}
                    </span>
                    {i === 0 && <div className="w-8 h-px bg-white/20 mx-1" />}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8">
              {/* ── Step 1: Choose Role ── */}
              {step === 'role' && (
                <div>
                  <h2 className="font-semibold text-gray-900 mb-1">Select your role</h2>
                  <p className="text-sm text-gray-500 mb-5">Choose the capacity in which you use the BUNEC system.</p>
                  <div className="space-y-3">
                    {ROLE_OPTIONS.map(opt => (
                      <button
                        key={opt.role}
                        onClick={() => setSelectedRole(opt.role)}
                        className={`w-full text-left rounded-xl border-2 p-4 transition-all ${
                          selectedRole === opt.role ? opt.activeColor : opt.color
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{opt.icon}</span>
                          <div>
                            <p className="font-semibold text-gray-900 text-sm">{opt.label}</p>
                            <p className="text-xs text-gray-500">{opt.desc}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <p className="text-xs text-amber-700 font-medium mb-1">Important / Important</p>
                    <p className="text-xs text-amber-600">
                      Your account will require approval from the Super Administrator before you can log in. You will be notified once approved.
                    </p>
                  </div>

                  <Button
                    className="w-full justify-center mt-5"
                    size="lg"
                    disabled={!selectedRole}
                    onClick={() => setStep('details')}
                  >
                    Continue
                  </Button>

                  <p className="text-center text-xs text-gray-400 mt-4">
                    Note: Admin accounts are created directly by the Super Administrator.
                  </p>
                </div>
              )}

              {/* ── Step 2: Details form ── */}
              {step === 'details' && selectedRole && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="font-semibold text-gray-900 mb-1">
                    {ROLE_OPTIONS.find(r => r.role === selectedRole)?.icon}{' '}
                    {ROLE_OPTIONS.find(r => r.role === selectedRole)?.label} details
                  </h2>

                  <Input
                    label="Full Name / Nom complet"
                    required
                    value={form.name}
                    onChange={e => set('name', e.target.value)}
                    placeholder="e.g. Dr. Jean Paul Mbah"
                  />

                  <Input
                    label="Username / Identifiant"
                    required
                    value={form.username}
                    onChange={e => set('username', e.target.value)}
                    placeholder="e.g. dr.mbah"
                    hint="Letters, numbers and dots only. Cannot be changed later."
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <Input
                        label="Password / Mot de passe"
                        required
                        type={showPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={e => set('password', e.target.value)}
                        placeholder="Min. 6 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(v => !v)}
                        className="absolute right-3 top-[38px] text-gray-400"
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    <Input
                      label="Confirm Password"
                      required
                      type="password"
                      value={form.confirmPassword}
                      onChange={e => set('confirmPassword', e.target.value)}
                      placeholder="Repeat password"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Region / Région <span className="text-cm-red">*</span>
                    </label>
                    <select
                      value={form.region}
                      onChange={e => set('region', e.target.value)}
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gov-500 bg-white"
                    >
                      <option value="">Select your region…</option>
                      {REGIONS.map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>

                  {(selectedRole === 'doctor' || selectedRole === 'hospital') && (
                    <>
                      <Input
                        label={selectedRole === 'doctor' ? 'Medical License Number / N° Ordre des Médecins' : 'Institution Name / Nom de l\'établissement'}
                        required
                        value={selectedRole === 'doctor' ? form.licenseNumber : form.institutionName}
                        onChange={e => set(selectedRole === 'doctor' ? 'licenseNumber' : 'institutionName', e.target.value)}
                        placeholder={selectedRole === 'doctor' ? 'e.g. CMR-MED-2020-001234' : 'e.g. Hôpital Général de Yaoundé'}
                      />
                      {selectedRole === 'hospital' && (
                        <Input
                          label="License / Agrément Number"
                          value={form.licenseNumber}
                          onChange={e => set('licenseNumber', e.target.value)}
                          placeholder="e.g. MINSANTE-2019-00456"
                        />
                      )}
                    </>
                  )}

                  {selectedRole === 'judge' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Court / Tribunal <span className="text-cm-red">*</span>
                        </label>
                        <select
                          value={form.court}
                          onChange={e => set('court', e.target.value)}
                          required
                          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gov-500 bg-white"
                        >
                          <option value="">Select your court…</option>
                          {form.region && COURTS[form.region as CameroonRegion]?.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                          {!form.region && <option disabled>Select a region first</option>}
                        </select>
                      </div>
                      <Input
                        label="Bar / Matricule Number"
                        value={form.licenseNumber}
                        onChange={e => set('licenseNumber', e.target.value)}
                        placeholder="e.g. CM-MAG-2015-00789"
                      />
                    </>
                  )}

                  {error && (
                    <div className="flex items-center gap-2 text-cm-red text-sm bg-red-50 border border-red-200 rounded-lg p-3">
                      <AlertCircle size={15} /> {error}
                    </div>
                  )}

                  <div className="flex gap-3 pt-1">
                    <Button type="button" variant="outline" onClick={() => setStep('role')}>
                      <ArrowLeft size={15} /> Back
                    </Button>
                    <Button type="submit" size="lg" loading={loading} className="flex-1 justify-center">
                      <UserPlus size={16} /> Submit Registration
                    </Button>
                  </div>
                </form>
              )}

              {/* ── Success ── */}
              {step === 'success' && (
                <div className="text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-green-50 border-2 border-cm-green flex items-center justify-center mx-auto mb-4">
                    <CheckCircle size={36} className="text-cm-green" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Registration Submitted!</h2>
                  <p className="text-sm text-gray-600 leading-relaxed mb-1">
                    Your account for <span className="font-semibold">{form.name}</span> has been submitted.
                  </p>
                  <p className="text-sm text-gray-500 leading-relaxed mb-6">
                    It is now pending approval by the Super Administrator. You will be able to log in once your account is approved. This typically takes 1–2 business days.
                  </p>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-left mb-6">
                    <p className="text-xs font-semibold text-gov-700 mb-2">Your account details:</p>
                    <div className="space-y-1 text-xs text-gray-600">
                      <div className="flex justify-between"><span>Username:</span><span className="font-mono font-bold">{form.username}</span></div>
                      <div className="flex justify-between"><span>Role:</span><span className="font-medium">{ROLE_OPTIONS.find(r => r.role === selectedRole)?.label}</span></div>
                      <div className="flex justify-between"><span>Region:</span><span>{form.region}</span></div>
                      <div className="flex justify-between"><span>Status:</span><span className="text-amber-600 font-medium">Pending Approval</span></div>
                    </div>
                  </div>
                  <Button onClick={() => navigate('login')} size="lg" className="w-full justify-center">
                    Go to Login
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Flag stripe bottom */}
          <div className="flex h-1 mt-4 rounded-full overflow-hidden max-w-xs mx-auto">
            <div className="flex-1 bg-cm-green" /><div className="flex-1 bg-cm-red" /><div className="flex-1 bg-cm-yellow" />
          </div>
        </div>
      </div>
    </div>
  )
}
