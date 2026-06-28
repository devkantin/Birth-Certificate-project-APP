import { useState } from 'react'
import { Eye, EyeOff, ArrowLeft, AlertCircle } from 'lucide-react'
import { useStore } from '../store/useStore'
import { Button } from '../components/ui/Button'

const DEMO_CREDENTIALS = [
  { role: 'Doctor / Médecin', username: 'doc.mbah', password: 'doctor123', color: 'bg-blue-50 border-blue-200' },
  { role: 'Hospital / Hôpital', username: 'clinique.grace', password: 'hospital123', color: 'bg-purple-50 border-purple-200' },
  { role: 'Admin (Centre)', username: 'admin.centre', password: 'admin123', color: 'bg-amber-50 border-amber-200' },
  { role: 'Judge / Juge', username: 'judge.ateba', password: 'judge123', color: 'bg-red-50 border-red-200' },
  { role: 'Super Admin', username: 'superadmin', password: 'super123', color: 'bg-gray-50 border-gray-200' },
]

export function Login() {
  const { login, navigate } = useStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    const ok = login(username, password)
    if (!ok) setError('Invalid username or password. Please try again.')
    setLoading(false)
  }

  const fillDemo = (u: string, p: string) => { setUsername(u); setPassword(p); setError('') }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2447] to-[#1a3a6b] flex flex-col">
      {/* Flag stripe */}
      <div className="flex h-1.5">
        <div className="flex-1 bg-cm-green" /><div className="flex-1 bg-cm-red" /><div className="flex-1 bg-cm-yellow" />
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: form */}
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <button onClick={() => navigate('landing')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors">
              <ArrowLeft size={16} /> Back / Retour
            </button>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">🇨🇲</span>
              <div>
                <h1 className="text-xl font-bold text-gray-900">BUNEC Connexion</h1>
                <p className="text-xs text-gray-500">Système National d'État Civil</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom d'utilisateur / Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gov-500"
                  placeholder="Enter your username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mot de passe / Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-gov-500"
                    placeholder="Enter your password"
                  />
                  <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-cm-red text-sm bg-red-50 border border-red-200 rounded-lg p-3">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              <Button type="submit" size="lg" loading={loading} className="w-full justify-center">
                Se connecter / Sign In
              </Button>
            </form>

            <div className="mt-5 pt-4 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-500 mb-2">New to BUNEC? Register as a doctor, hospital or judge.</p>
              <button
                onClick={() => navigate('register')}
                className="text-sm font-medium text-gov-700 hover:text-gov-900 underline transition-colors"
              >
                Créer un compte / Create an Account →
              </button>
            </div>
          </div>

          {/* Right: demo credentials */}
          <div className="text-white">
            <h2 className="text-lg font-bold mb-4">Comptes de démonstration</h2>
            <p className="text-white/60 text-sm mb-5">Click any role to fill credentials automatically:</p>
            <div className="space-y-3">
              {DEMO_CREDENTIALS.map(cred => (
                <button
                  key={cred.username}
                  onClick={() => fillDemo(cred.username, cred.password)}
                  className={`w-full text-left rounded-xl border p-4 transition-all hover:scale-[1.01] ${cred.color}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">{cred.role}</p>
                      <p className="text-xs text-gray-500 mt-0.5 font-mono">{cred.username} / {cred.password}</p>
                    </div>
                    <ArrowLeft size={14} className="text-gray-400 rotate-180" />
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-6 p-4 bg-white/10 rounded-xl">
              <p className="text-xs text-white/60 font-medium mb-1">Workflow</p>
              <p className="text-xs text-white/50 leading-relaxed">
                1. Doctor/Hospital submits report → 2. Admin verifies & registers → 3. Certificate hashed & immutable → 4. Judge court order required for any change
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
