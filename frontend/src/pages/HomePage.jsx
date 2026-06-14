import { useNavigate } from 'react-router-dom'
import { getFarmer } from '../services/api'

const features = [
  { icon: '💬', title: 'AI Farming Chat',    desc: 'Ask any question about crops, pests, fertilizers or schemes',  path: '/chat',    color: 'bg-green-50 border-green-200 hover:bg-green-100' },
  { icon: '⛅', title: 'Weather Forecast',   desc: '7-day weather forecast with farming advisories',                path: '/weather', color: 'bg-sky-50 border-sky-200 hover:bg-sky-100' },
  { icon: '📈', title: 'Price Prediction',   desc: 'Predict mandi prices and decide the best time to sell',       path: '/prices',  color: 'bg-amber-50 border-amber-200 hover:bg-amber-100' },
  { icon: '👤', title: 'My Profile',         desc: 'Manage your details and view your query history',              path: '/profile', color: 'bg-purple-50 border-purple-200 hover:bg-purple-100' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const farmer = getFarmer()

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-6 text-white mb-8 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-2xl">
            {farmer?.name?.[0]?.toUpperCase() || '🌾'}
          </div>
          <div>
            <h1 className="text-2xl font-bold">Welcome, {farmer?.name || 'Farmer'}! 👋</h1>
            <p className="text-green-100 mt-0.5">
              {farmer?.village ? `📍 ${farmer.village}` : 'Your smart farming assistant is ready'}
            </p>
          </div>
        </div>
        <div className="mt-4 flex gap-2 flex-wrap">
          <span className="bg-white/20 px-3 py-1 rounded-full text-sm">📱 {farmer?.mobile}</span>
          <span className="bg-white/20 px-3 py-1 rounded-full text-sm">🌐 {farmer?.preferredLanguage}</span>
        </div>
      </div>

      {/* Quick start */}
      <h2 className="text-lg font-bold text-gray-700 mb-4">What would you like to do?</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {features.map(({ icon, title, desc, path, color }) => (
          <button key={path} onClick={() => navigate(path)}
            className={`${color} border-2 rounded-2xl p-5 text-left transition-all hover:shadow-md hover:-translate-y-0.5 active:scale-95`}>
            <div className="text-3xl mb-3">{icon}</div>
            <h3 className="font-bold text-gray-800 text-base">{title}</h3>
            <p className="text-sm text-gray-500 mt-1">{desc}</p>
          </button>
        ))}
      </div>

      {/* Quick ask */}
      <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 mb-3">💡 Quick Questions</h3>
        <div className="flex flex-wrap gap-2">
          {[
            'How to control fall armyworm in maize?',
            'Best fertilizer for paddy?',
            'PM-KISAN scheme eligibility',
            'When to irrigate tomatoes?',
            'Organic pest control methods',
          ].map(q => (
            <button key={q} onClick={() => navigate('/chat', { state: { query: q } })}
              className="bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 text-sm px-3 py-2 rounded-full transition-colors">
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
