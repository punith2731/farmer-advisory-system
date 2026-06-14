import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { getFarmer, removeToken, removeFarmer } from '../services/api'

export default function Navbar({ onMenuClick }) {
  const navigate = useNavigate()
  const location = useLocation()
  const farmer = getFarmer()
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const logout = () => {
    removeToken(); removeFarmer()
    navigate('/login')
  }

  const navLinks = [
    { path: '/',        label: '🏠 Home' },
    { path: '/chat',    label: '💬 Chat' },
    { path: '/weather', label: '⛅ Weather' },
    { path: '/prices',  label: '📈 Prices' },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-green-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🌾</span>
          <span className="font-bold text-xl text-green-700">KisanAI</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ path, label }) => (
            <Link key={path} to={path}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === path
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
              }`}>
              {label}
            </Link>
          ))}
        </div>

        {/* Profile dropdown */}
        <div className="flex items-center gap-3">
          {farmer && (
            <div className="relative">
              <button onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 bg-green-50 hover:bg-green-100 px-3 py-2 rounded-full transition-colors">
                <div className="w-7 h-7 bg-green-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {farmer.name?.[0]?.toUpperCase() || 'F'}
                </div>
                <span className="text-sm font-medium text-green-800 hidden sm:block">{farmer.name}</span>
                <span className="text-xs text-gray-400">▼</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                  <Link to="/profile" onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-green-50">
                    👤 My Profile
                  </Link>
                  <hr className="my-1 border-gray-100" />
                  <button onClick={logout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile menu button */}
          <button onClick={onMenuClick} className="md:hidden p-2 rounded-lg hover:bg-green-50 text-gray-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  )
}
