import { useState, useEffect } from 'react'
import { farmerAPI, saveFarmer, getFarmer, removeToken, removeFarmer } from '../services/api'
import { useNavigate } from 'react-router-dom'

const LANGUAGES = ['English', 'Kannada', 'Hindi', 'Tamil', 'Telugu', 'Marathi']

export default function ProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    farmerAPI.getMyProfile()
      .then(p => { setProfile(p); setForm(p) })
      .catch(() => setProfile(getFarmer()))
      .finally(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true); setMsg('')
    try {
      const updated = await farmerAPI.updateMyProfile({
        name: form.name, village: form.village,
        email: form.email, state: form.state,
        district: form.district, preferredLanguage: form.preferredLanguage,
      })
      setProfile(updated)
      saveFarmer({ ...getFarmer(), name: updated.name, preferredLanguage: updated.preferredLanguage })
      setEditing(false)
      setMsg('✅ Profile updated successfully!')
    } catch (err) {
      setMsg('❌ ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const logout = () => { removeToken(); removeFarmer(); navigate('/login') }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin text-4xl">⏳</div>
    </div>
  )

  const p = profile || {}

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">👤 My Profile</h1>

      {/* Avatar card */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-6 text-white mb-6 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-3xl font-bold">
            {p.name?.[0]?.toUpperCase() || 'F'}
          </div>
          <div>
            <h2 className="text-xl font-bold">{p.name || 'Farmer'}</h2>
            <p className="text-green-100">📱 {p.mobile}</p>
            {p.village && <p className="text-green-100 text-sm">📍 {p.village}</p>}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="bg-white/20 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold">{p.totalQueries || 0}</p>
            <p className="text-xs text-green-100">Questions Asked</p>
          </div>
          <div className="bg-white/20 rounded-xl p-3 text-center">
            <p className="text-sm font-medium">{p.preferredLanguage || 'English'}</p>
            <p className="text-xs text-green-100">Preferred Language</p>
          </div>
        </div>
      </div>

      {msg && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm ${msg.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
          {msg}
        </div>
      )}

      {/* Details */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-700">Personal Details</h3>
          {!editing && (
            <button onClick={() => setEditing(true)}
              className="text-green-600 hover:text-green-700 text-sm font-medium border border-green-200 hover:border-green-400 px-3 py-1.5 rounded-lg transition-colors">
              ✏️ Edit
            </button>
          )}
        </div>

        <div className="space-y-3">
          {[
            { label: 'Full Name', key: 'name', placeholder: 'Your name' },
            { label: 'Village / City', key: 'village', placeholder: 'e.g. Tumkur' },
            { label: 'Email', key: 'email', placeholder: 'your@email.com' },
            { label: 'State', key: 'state', placeholder: 'e.g. Karnataka' },
            { label: 'District', key: 'district', placeholder: 'e.g. Tumkur' },
          ].map(({ label, key, placeholder }) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs text-gray-400 w-28 flex-shrink-0">{label}</span>
              {editing ? (
                <input value={form[key] || ''} onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="flex-1 border-2 border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:border-green-400 outline-none transition-colors" />
              ) : (
                <span className="text-sm text-gray-700 font-medium">{p[key] || <span className="text-gray-300">—</span>}</span>
              )}
            </div>
          ))}

          {/* Language */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 w-28 flex-shrink-0">Language</span>
            {editing ? (
              <select value={form.preferredLanguage || 'English'}
                onChange={e => setForm(prev => ({ ...prev, preferredLanguage: e.target.value }))}
                className="flex-1 border-2 border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:border-green-400 outline-none bg-white transition-colors">
                {LANGUAGES.map(l => <option key={l}>{l}</option>)}
              </select>
            ) : (
              <span className="text-sm text-gray-700 font-medium">{p.preferredLanguage || 'English'}</span>
            )}
          </div>
        </div>

        {editing && (
          <div className="flex gap-2 mt-4">
            <button onClick={save} disabled={saving}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors">
              {saving ? '⏳ Saving...' : '💾 Save Changes'}
            </button>
            <button onClick={() => { setEditing(false); setForm(profile) }}
              className="flex-1 border-2 border-gray-200 hover:border-gray-300 text-gray-600 py-2.5 rounded-xl text-sm font-semibold transition-colors">
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Joined date */}
      {p.registeredAt && (
        <p className="text-xs text-gray-400 text-center mb-4">
          Member since {new Date(p.registeredAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      )}

      {/* Logout */}
      <button onClick={logout}
        className="w-full border-2 border-red-200 hover:bg-red-50 text-red-500 py-3 rounded-xl text-sm font-semibold transition-colors">
        🚪 Logout
      </button>
    </div>
  )
}
