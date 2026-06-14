import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { otpAPI, saveToken, saveFarmer, getFarmer } from '../services/api'

const LANGUAGES = ['English', 'Kannada', 'Hindi', 'Tamil', 'Telugu', 'Marathi']

export default function LoginPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('mobile') // mobile | otp | register
  const [mobile, setMobile] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [isNewUser, setIsNewUser] = useState(false)
  const [name, setName] = useState('')
  const [village, setVillage] = useState('')
  const [language, setLanguage] = useState('English')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [devOtp, setDevOtp] = useState('') // shown in dev mode

  // Redirect if already logged in
  if (getFarmer()) { navigate('/'); return null }

  const sendOtp = async (e) => {
    e.preventDefault()
    setError('')
    if (!/^[6-9]\d{9}$/.test(mobile)) { setError('Enter a valid 10-digit mobile number'); return }
    setLoading(true)
    try {
      const res = await otpAPI.send(mobile)
      setIsNewUser(res.isNewUser)
      setDevOtp(res.otp) // dev only
      setStep(res.isNewUser ? 'register' : 'otp')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleOtpInput = (val, idx) => {
    if (!/^\d?$/.test(val)) return
    const next = [...otp]
    next[idx] = val
    setOtp(next)
    if (val && idx < 5) document.getElementById(`otp-${idx + 1}`)?.focus()
    if (!val && idx > 0) document.getElementById(`otp-${idx - 1}`)?.focus()
  }

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) setOtp(pasted.split(''))
    e.preventDefault()
  }

  const verifyOtp = async (e) => {
    e.preventDefault()
    setError('')
    const otpStr = otp.join('')
    if (otpStr.length < 6) { setError('Enter the 6-digit OTP'); return }
    if (isNewUser && !name.trim()) { setError('Please enter your name'); return }
    setLoading(true)
    try {
      const res = await otpAPI.verify(mobile, otpStr, name, village, language)
      saveToken(res.token)
      saveFarmer({ id: res.farmerId, name: res.name, mobile: res.mobile, preferredLanguage: res.preferredLanguage })
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🌾</div>
          <h1 className="text-3xl font-bold text-green-800">KisanAI</h1>
          <p className="text-green-600 mt-1">Smart Farming Assistant</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 border border-green-100">

          {/* Step 1: Enter mobile */}
          {step === 'mobile' && (
            <form onSubmit={sendOtp} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-1">Welcome 👋</h2>
                <p className="text-sm text-gray-500">Enter your mobile number to get started</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                <div className="flex items-center border-2 border-gray-200 rounded-xl focus-within:border-green-500 transition-colors">
                  <span className="pl-4 text-gray-500 font-medium">+91</span>
                  <input
                    type="tel" maxLength={10} value={mobile}
                    onChange={e => setMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="flex-1 px-3 py-3 outline-none text-gray-800 bg-transparent rounded-xl text-lg tracking-widest"
                    autoFocus
                  />
                </div>
              </div>

              {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">⚠️ {error}</p>}

              <button type="submit" disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                {loading ? <><span className="animate-spin">⏳</span> Sending OTP...</> : '📱 Send OTP'}
              </button>
            </form>
          )}

          {/* Step 2+3: OTP + optional registration */}
          {(step === 'otp' || step === 'register') && (
            <form onSubmit={verifyOtp} className="space-y-5">
              <div>
                <button type="button" onClick={() => { setStep('mobile'); setOtp(['','','','','','']); setError('') }}
                  className="text-green-600 text-sm hover:underline mb-3 flex items-center gap-1">
                  ← Change number
                </button>
                <h2 className="text-xl font-bold text-gray-800 mb-1">
                  {isNewUser ? 'Create Account' : 'Enter OTP'}
                </h2>
                <p className="text-sm text-gray-500">
                  OTP sent to <span className="font-semibold text-gray-700">+91 {mobile}</span>
                </p>

                {/* Dev OTP hint */}
                {devOtp && (
                  <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-center gap-2">
                    <span className="text-amber-600 text-xs font-mono">🔑 Dev OTP: <strong className="text-lg tracking-widest">{devOtp}</strong></span>
                  </div>
                )}
              </div>

              {/* OTP boxes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">6-Digit OTP</label>
                <div className="flex gap-2 justify-between" onPaste={handleOtpPaste}>
                  {otp.map((digit, idx) => (
                    <input key={idx} id={`otp-${idx}`}
                      type="tel" maxLength={1} value={digit}
                      onChange={e => handleOtpInput(e.target.value, idx)}
                      className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                    />
                  ))}
                </div>
              </div>

              {/* Registration fields for new users */}
              {isNewUser && (
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  <p className="text-sm font-medium text-gray-600">Tell us about yourself</p>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Your Name *</label>
                    <input value={name} onChange={e => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-green-500 outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Village / City</label>
                    <input value={village} onChange={e => setVillage(e.target.value)}
                      placeholder="e.g. Tumkur"
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-green-500 outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Preferred Language</label>
                    <select value={language} onChange={e => setLanguage(e.target.value)}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-green-500 outline-none transition-colors bg-white">
                      {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">⚠️ {error}</p>}

              <button type="submit" disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                {loading
                  ? <><span className="animate-spin">⏳</span> Verifying...</>
                  : isNewUser ? '✅ Create Account' : '✅ Verify & Login'}
              </button>

              <button type="button" onClick={sendOtp}
                className="w-full text-green-600 text-sm hover:underline">
                Resend OTP
              </button>
            </form>
          )}

        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          KisanAI — Empowering farmers with AI 🌱
        </p>
      </div>
    </div>
  )
}
