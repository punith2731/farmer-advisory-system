import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { chatAPI, getFarmer } from '../services/api'

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} mb-4`}>
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold ${
        isUser ? 'bg-green-600 text-white' : 'bg-amber-100 text-amber-800'
      }`}>
        {isUser ? (getFarmer()?.name?.[0]?.toUpperCase() || 'F') : '🌾'}
      </div>
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
        isUser
          ? 'bg-green-600 text-white rounded-tr-sm'
          : 'bg-white border border-gray-100 shadow-sm text-gray-800 rounded-tl-sm'
      }`}>
        {msg.content}
        {msg.loading && <span className="inline-block animate-pulse ml-1">▌</span>}
      </div>
    </div>
  )
}

export default function ChatPage() {
  const location = useLocation()
  const farmer = getFarmer()
  const lang = farmer?.preferredLanguage || 'English'

  const [messages, setMessages] = useState([
    { role: 'assistant', content: '👋 Hello! I\'m your AI farming assistant. Ask me anything about crops, pests, fertilizers, irrigation, or government schemes like PM-KISAN.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [followUps, setFollowUps] = useState([])
  const bottomRef = useRef(null)

  // Handle quick question from home page
  useEffect(() => {
    if (location.state?.query) {
      setInput(location.state.query)
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (text) => {
    const q = (text || input).trim()
    if (!q || loading) return
    setInput('')
    setFollowUps([])
    setMessages(prev => [...prev, { role: 'user', content: q }])
    setLoading(true)

    const history = messages.slice(-6).map(m => ({ role: m.role, content: m.content }))

    try {
      const res = await chatAPI.send(q, lang, history)
      setMessages(prev => [...prev, { role: 'assistant', content: res.response }])
      if (res.followUpQuestions?.length) setFollowUps(res.followUpQuestions)
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Sorry, I couldn't process that. Please try again. (${err.message})`
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>
      {/* Header */}
      <div className="bg-white rounded-2xl border border-green-100 px-4 py-3 mb-3 flex items-center gap-3 shadow-sm">
        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-xl">🌾</div>
        <div>
          <h2 className="font-bold text-gray-800 text-sm">KisanAI Assistant</h2>
          <p className="text-xs text-green-600">● Online · {lang}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-2 px-1">
        {messages.map((msg, i) => <Message key={i} msg={msg} />)}
        {loading && (
          <div className="flex gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-sm">🌾</div>
            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1 items-center h-5">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Follow-up suggestions */}
      {followUps.length > 0 && (
        <div className="flex gap-2 flex-wrap py-2">
          {followUps.map((q, i) => (
            <button key={i} onClick={() => send(q)}
              className="bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 text-xs px-3 py-1.5 rounded-full transition-colors">
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="bg-white border-2 border-gray-200 focus-within:border-green-500 rounded-2xl flex items-end gap-2 p-2 transition-colors mt-2">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder="Ask about crops, pests, fertilizers, govt schemes..."
          rows={1}
          className="flex-1 resize-none outline-none text-sm text-gray-800 px-2 py-1 max-h-32"
        />
        <button onClick={() => send()}
          disabled={!input.trim() || loading}
          className="bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>
    </div>
  )
}
