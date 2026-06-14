import { Link, useLocation } from 'react-router-dom'

const links = [
  { path: '/',        icon: '🏠', label: 'Home' },
  { path: '/chat',    icon: '💬', label: 'Farmer Chat' },
  { path: '/weather', icon: '⛅', label: 'Weather' },
  { path: '/prices',  icon: '📈', label: 'Price Prediction' },
  { path: '/profile', icon: '👤', label: 'My Profile' },
]

export default function Sidebar({ open, onClose }) {
  const location = useLocation()

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={onClose} />}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-white shadow-xl z-50 transform transition-transform duration-300 md:hidden
        ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-5 border-b border-green-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌾</span>
            <span className="font-bold text-lg text-green-700">KisanAI</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        <nav className="p-4 space-y-1">
          {links.map(({ path, icon, label }) => (
            <Link key={path} to={path} onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                location.pathname === path
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:bg-green-50'
              }`}>
              <span className="text-lg">{icon}</span>
              {label}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  )
}
