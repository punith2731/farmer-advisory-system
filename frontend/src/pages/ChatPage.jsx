import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { BookOpen, ChevronRight, Leaf, Send, Sparkles, Sprout } from 'lucide-react'
import { chatAPI, getFarmer } from '../services/api'

function AnswerText({ text }) {
  const lines = (text || '').split('\n')
  return <div className="space-y-2">
    {lines.map((line, index) => {
      const value = line.replace(/^•\s*/, '')
      if (line.startsWith('•')) return <div key={index} className="flex gap-2"><span className="mt-1 text-emerald-600">•</span><span>{value}</span></div>
      if (/^sources from uploaded pdfs:/i.test(line)) return <p key={index} className="mt-4 border-t border-emerald-100 pt-3 text-xs font-bold uppercase tracking-[.12em] text-emerald-700">{line}</p>
      if (/^\[Source \d+\]/.test(line)) return <p key={index} className="text-xs font-medium text-emerald-700">{line}</p>
      return line ? <p key={index}>{line}</p> : null
    })}
  </div>
}

function Message({ message }) {
  const user = message.role === 'user'
  const farmer = getFarmer()
  return <div className={`mb-6 flex gap-3 ${user ? 'flex-row-reverse' : ''}`}>
    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${user ? 'bg-emerald-700 text-white' : 'bg-[#eaf4e8] text-emerald-800'}`}>
      {user ? (farmer?.name?.[0]?.toUpperCase() || 'F') : <Sprout size={19} />}
    </div>
    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[78%] ${user ? 'rounded-tr-sm bg-emerald-700 text-white shadow-lg shadow-emerald-900/10' : 'rounded-tl-sm border border-[#e2ece1] bg-white text-[#264434] shadow-sm'}`}>
      {user ? message.content : <AnswerText text={message.content} />}
    </div>
  </div>
}

const suggestions = ['PM-KISAN eligibility', 'How to manage pests in paddy?', 'Recommended fertilizer for maize']

export default function ChatPage() {
  const location = useLocation()
  const farmer = getFarmer()
  const language = farmer?.preferredLanguage || 'English'
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Namaste! I answer from the agricultural PDFs in our knowledge library. Ask a question about crops, pests, fertilizers, irrigation, or PM-KISAN.' }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [followUps, setFollowUps] = useState([])
  const bottomRef = useRef(null)

  useEffect(() => { if (location.state?.query) setInput(location.state.query) }, [location.state])
  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages, loading])

  const send = async (question) => {
    const prompt = (question || input).trim()
    if (!prompt || loading) return
    const history = messages.slice(-6).map(({ role, content }) => ({ role, content }))
    setInput(''); setFollowUps([]); setMessages(current => [...current, { role: 'user', content: prompt }]); setLoading(true)
    try {
      const result = await chatAPI.send(prompt, language, history)
      setMessages(current => [...current, { role: 'assistant', content: result.response }])
      setFollowUps(result.followUpQuestions || [])
    } catch (error) {
      setMessages(current => [...current, { role: 'assistant', content: `I could not reach the document assistant. ${error.message}` }])
    } finally { setLoading(false) }
  }

  const shownSuggestions = followUps.length ? followUps : suggestions
  return <div className="mx-auto flex h-[calc(100vh-64px)] max-w-5xl flex-col px-4 py-5 lg:px-6">
    <header className="mb-4 flex items-center justify-between rounded-2xl border border-[#e2ece1] bg-white/90 px-4 py-3 shadow-sm backdrop-blur sm:px-5">
      <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-lime-200"><Leaf size={20} /></div><div><h1 className="font-display text-lg font-semibold text-[#183b2b]">KisanAI document assistant</h1><p className="text-xs text-[#6d8675]">Answers grounded in your uploaded PDFs · {language}</p></div></div>
      <div className="hidden items-center gap-2 rounded-full bg-[#eff7ed] px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:flex"><BookOpen size={14} /> PDF grounded</div>
    </header>

    <main className="flex-1 overflow-y-auto rounded-[1.5rem] border border-[#e2ece1] bg-[#f7faf5] px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-3xl">{messages.map((message, index) => <Message key={index} message={message} />)}
        {loading && <div className="mb-6 flex gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf4e8] text-emerald-800"><Sprout size={19} /></div><div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-[#e2ece1] bg-white px-4 py-3"><span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500" /><span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:150ms]" /><span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:300ms]" /></div></div>}
        <div ref={bottomRef} />
      </div>
    </main>

    <div className="mx-auto w-full max-w-3xl pt-3">
      <div className="mb-3 flex items-center gap-2 overflow-x-auto pb-1"><Sparkles size={15} className="shrink-0 text-amber-500" />{shownSuggestions.slice(0, 3).map((item, index) => <button key={`${item}-${index}`} onClick={() => send(item)} disabled={loading} className="shrink-0 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-50">{item}</button>)}</div>
      <div className="flex items-end gap-2 rounded-2xl border border-[#cfe0d0] bg-white p-2 shadow-[0_8px_25px_rgba(31,75,50,.08)] focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-600/10">
        <textarea value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send() } }} placeholder="Ask a question from the farming documents…" rows={1} className="max-h-28 min-h-[42px] flex-1 resize-none bg-transparent px-3 py-2 text-sm text-[#183b2b] outline-none placeholder:text-[#95a79a]" />
        <button onClick={() => send()} disabled={!input.trim() || loading} aria-label="Send question" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"><Send size={18} /><ChevronRight className="hidden" /></button>
      </div>
      <p className="mt-2 text-center text-[11px] text-[#7c9081]">KisanAI cites the PDFs used for each answer. Press Enter to send · Shift + Enter for a new line.</p>
    </div>
  </div>
}
