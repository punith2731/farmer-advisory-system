import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Leaf, LockKeyhole,
  Phone, ShieldCheck, Sprout, Wheat
} from 'lucide-react'
import { getFarmer, otpAPI, saveFarmer, saveToken } from '../services/api'

const LANGUAGES = ['English', 'Kannada', 'Hindi', 'Tamil', 'Telugu', 'Marathi']

export default function LoginPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('mobile')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [name, setName] = useState('')
  const [village, setVillage] = useState('')
  const [language, setLanguage] = useState('English')
  const [error, setError] = useState('')
  const [isNewUser, setIsNewUser] = useState(false)
  const [loading, setLoading] = useState(false)
  const inputs = useRef([])

  useEffect(() => {
    if (getFarmer()) navigate('/', { replace: true })
  }, [navigate])

  const start = async (event) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const response = await otpAPI.send(email)
      setIsNewUser(Boolean(response.isNewUser))
      setStep('verify')
      window.setTimeout(() => inputs.current[0]?.focus(), 50)
    } catch (err) {
      setError(err.message || 'Unable to send a verification code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const updateOtp = (value, index) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const next = [...otp]
    next[index] = digit
    setOtp(next)
    if (digit && index < 5) inputs.current[index + 1]?.focus()
  }

  const pasteOtp = (event) => {
    const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('')
    if (digits.length) {
      setOtp([...digits, ...Array(6).fill('')].slice(0, 6))
      inputs.current[Math.min(digits.length, 5)]?.focus()
    }
    event.preventDefault()
  }

  const completeSignIn = async () => {
    setError('')
    setLoading(true)
    try {
      const response = await otpAPI.verify(email, otp.join(''), name.trim(), village.trim(), mobile, language)
      saveToken(response.token)
      saveFarmer({
        id: response.farmerId,
        name: response.name,
        mobile: response.mobile,
        email,
        village: village.trim(),
        preferredLanguage: response.preferredLanguage,
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'The verification code could not be confirmed.')
    } finally {
      setLoading(false)
    }
  }

  const continueToProfile = async (event) => {
    event.preventDefault()
    if (otp.join('').length !== 6) {
      setError('Enter all 6 digits to continue.')
      return
    }
    if (isNewUser) {
      setError('')
      setStep('profile')
      return
    }
    await completeSignIn()
  }

  const complete = async (event) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Please tell us your name.')
      return
    }
    await completeSignIn()
  }

  const back = () => {
    setError('')
    if (step === 'profile') setStep('verify')
    else {
      setStep('mobile')
      setOtp(['', '', '', '', '', ''])
    }
  }

  return (
    <div className="login-page min-h-screen overflow-hidden bg-[#f7f5ee] text-[#183b2b]">
      <div className="absolute inset-0 login-grid opacity-40" />
      <div className="absolute -top-20 -left-20 h-80 w-80 rounded-full bg-lime-200/40 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />

      <main className="relative mx-auto grid min-h-screen max-w-7xl lg:grid-cols-[1.1fr_.9fr]">
        <section className="hidden flex-col justify-between border-r border-[#dce4d5] px-12 py-10 lg:flex xl:px-16">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-bold tracking-[0.16em] text-emerald-800 uppercase">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-lime-200"><Wheat size={19} /></span>
              KisanAI
            </div>
            <div className="mt-20 max-w-xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 px-4 py-2 text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-lime-500" /> YOUR FIELD COMPANION, ALWAYS ON
              </p>
              <h1 className="font-display text-6xl font-semibold leading-[1.03] tracking-tight text-[#163f2c]">
                Better decisions, <span className="text-emerald-600">grown daily.</span>
              </h1>
              <p className="mt-7 max-w-md text-lg leading-8 text-[#54715e]">
                Personalised crop advice, local weather intelligence, and market signals—made simple for every farmer.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] bg-[#1e593b] p-7 text-white shadow-2xl shadow-emerald-950/20">
            <div className="absolute -right-9 -top-10 h-44 w-44 rounded-full border-[22px] border-lime-300/20" />
            <Sprout className="absolute bottom-5 right-7 text-lime-300/30" size={92} strokeWidth={1.2} />
            <p className="relative text-sm font-medium text-lime-100">Made for the season ahead</p>
            <div className="relative mt-5 grid grid-cols-3 gap-4">
              {[['24/7', 'AI guidance'], ['6', 'Languages'], ['1', 'Simple login']].map(([value, label]) => (
                <div key={label} className="border-l border-white/20 pl-4 first:border-l-0 first:pl-0">
                  <p className="font-display text-2xl font-semibold">{value}</p>
                  <p className="mt-1 text-xs text-emerald-100">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-8 sm:px-8 lg:px-12">
          <div className="w-full max-w-md">
            <div className="mb-10 flex items-center justify-between lg:hidden">
              <div className="flex items-center gap-2 text-sm font-bold tracking-[0.14em] text-emerald-800 uppercase">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-lime-200"><Wheat size={19} /></span>KisanAI
              </div>
              <Leaf className="text-emerald-600" size={24} />
            </div>

            <div className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-[0_24px_70px_rgba(29,72,47,.13)] backdrop-blur sm:p-9">
              <div className="mb-8 flex items-center gap-2">
                {['mobile', 'verify', 'profile'].map((item, index) => (
                  <div key={item} className={`h-1.5 flex-1 rounded-full ${['mobile', 'verify', 'profile'].indexOf(step) >= index ? 'bg-emerald-600' : 'bg-[#e7ede5]'}`} />
                ))}
              </div>

              {step === 'mobile' && <form onSubmit={start}>
                <p className="text-sm font-bold uppercase tracking-[.15em] text-emerald-600">Welcome to KisanAI</p>
                <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#183b2b]">Let’s get growing.</h2>
                <p className="mt-3 leading-6 text-[#6b806f]">Enter your email to access your personal farming assistant.</p>
                <label className="mt-8 block text-sm font-semibold text-[#355442]">Email address</label>
                <div className="mt-2 flex items-center rounded-2xl border border-[#d9e4d7] bg-[#fbfcf9] px-4 transition focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-600/10">
                  <Phone size={19} className="text-emerald-700" />
                  <input value={email} onChange={e => setEmail(e.target.value.trim())} type="email" autoComplete="email" autoFocus placeholder="you@example.com" className="w-full bg-transparent py-4 pl-3 text-base font-semibold text-[#183b2b] outline-none placeholder:font-normal placeholder:text-[#abb9ad]" />
                </div>
                {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
                <button disabled={loading} className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-4 font-bold text-white shadow-lg shadow-emerald-800/20 transition hover:bg-emerald-800 active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-70">{loading ? 'Sending code…' : 'Continue'} <ArrowRight size={19} /></button>
                <p className="mt-5 text-center text-xs leading-5 text-[#809181]">By continuing, you agree to receive a one-time verification email.</p>
              </form>}

              {step === 'verify' && <form onSubmit={continueToProfile}>
                <button type="button" onClick={back} className="mb-7 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-900"><ArrowLeft size={16} /> Change number</button>
                <p className="text-sm font-bold uppercase tracking-[.15em] text-emerald-600">Quick verification</p>
                <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#183b2b]">Enter your access code.</h2>
                <p className="mt-3 leading-6 text-[#6b806f]">We sent a 6-digit code to <strong className="font-semibold text-[#355442]">{email}</strong>.</p>
                <div className="mt-8 flex justify-between gap-2" onPaste={pasteOtp}>
                  {otp.map((digit, index) => <input key={index} ref={el => { inputs.current[index] = el }} value={digit} onChange={e => updateOtp(e.target.value, index)} onKeyDown={e => { if (e.key === 'Backspace' && !otp[index] && index) inputs.current[index - 1]?.focus() }} inputMode="numeric" maxLength="1" aria-label={`Digit ${index + 1}`} className="h-12 min-w-0 flex-1 rounded-xl border border-[#d9e4d7] bg-[#fbfcf9] text-center text-xl font-bold text-emerald-800 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 sm:h-14" />)}
                </div>
                <div className="mt-5 flex gap-3 rounded-xl bg-[#f3f8f1] p-3 text-sm text-[#557362]"><ShieldCheck className="mt-0.5 shrink-0 text-emerald-700" size={18} /><span><strong>Secure sign-in:</strong> enter the code sent to your email. It expires shortly.</span></div>
                {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
                <button disabled={loading} className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-4 font-bold text-white shadow-lg shadow-emerald-800/20 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70">{loading ? 'Verifying…' : 'Verify & continue'} <ArrowRight size={19} /></button>
              </form>}

              {step === 'profile' && <form onSubmit={complete}>
                <button type="button" onClick={back} className="mb-7 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-900"><ArrowLeft size={16} /> Back</button>
                <p className="text-sm font-bold uppercase tracking-[.15em] text-emerald-600">Almost there</p>
                <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#183b2b]">Make it yours.</h2>
                <p className="mt-3 leading-6 text-[#6b806f]">A few details help us tailor advice to your farm.</p>
                <div className="mt-7 space-y-4">
                  <label className="block"><span className="mb-2 block text-sm font-semibold text-[#355442]">Your name</span><input value={name} onChange={e => setName(e.target.value)} autoFocus placeholder="e.g. Ramesh Kumar" className="form-input" /></label>
                  <label className="block"><span className="mb-2 block text-sm font-semibold text-[#355442]">Village or town <em className="font-normal text-[#8b9a8d]">(optional)</em></span><input value={village} onChange={e => setVillage(e.target.value)} placeholder="e.g. Tumakuru" className="form-input" /></label>
                  <label className="block"><span className="mb-2 block text-sm font-semibold text-[#355442]">Mobile number</span><input value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" placeholder="98765 43210" className="form-input" /></label>
                  <label className="block"><span className="mb-2 block text-sm font-semibold text-[#355442]">Preferred language</span><div className="relative"><select value={language} onChange={e => setLanguage(e.target.value)} className="form-input appearance-none">{LANGUAGES.map(item => <option key={item}>{item}</option>)}</select><ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-emerald-700" size={18} /></div></label>
                </div>
                {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
                <button disabled={loading} className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-4 font-bold text-white shadow-lg shadow-emerald-800/20 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70">{loading ? 'Creating your account…' : 'Start using KisanAI'} <Check size={19} /></button>
              </form>}
            </div>
            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#718171]"><LockKeyhole size={13} /> Your details stay private and secure.</div>
          </div>
        </section>
      </main>
    </div>
  )
}
