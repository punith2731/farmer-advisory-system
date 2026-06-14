import { useState } from 'react'
import { weatherAPI } from '../services/api'

const DAYS_OPTIONS = [3, 7, 10]

function WeatherCard({ day }) {
  const icons = { 0: '☀️', 1: '⛅', 2: '🌧️', 3: '🌩️' }
  const icon = day.rain_mm > 20 ? icons[2] : day.rain_mm > 5 ? icons[1] : icons[0]
  return (
    <div className="bg-white rounded-2xl border border-sky-100 p-4 text-center shadow-sm hover:shadow-md transition-shadow">
      <p className="text-xs text-gray-400 font-medium">{new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
      <div className="text-3xl my-2">{icon}</div>
      <p className="font-bold text-gray-800">{Math.round(day.temp_max)}° / {Math.round(day.temp_min)}°</p>
      <p className="text-xs text-sky-600 mt-1">💧 {day.rain_mm?.toFixed(1)} mm</p>
      <p className="text-xs text-gray-400">{day.rain_prob}% rain</p>
    </div>
  )
}

export default function WeatherPage() {
  const [location, setLocation] = useState('')
  const [days, setDays] = useState(7)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const search = async (e) => {
    e.preventDefault()
    if (!location.trim()) { setError('Please enter a location'); return }
    setError(''); setLoading(true); setData(null)
    try {
      const res = await weatherAPI.getForecast(location.trim(), days)
      setData(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">⛅ Weather Forecast</h1>
        <p className="text-gray-500 text-sm mt-1">Get accurate weather forecasts for your farming location</p>
      </div>

      {/* Search */}
      <form onSubmit={search} className="bg-white rounded-2xl border border-sky-100 shadow-sm p-5 mb-6 flex flex-col sm:flex-row gap-3">
        <input value={location} onChange={e => setLocation(e.target.value)}
          placeholder="Enter village, city e.g. Tumkur, Bengaluru"
          className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-sky-400 outline-none transition-colors" />
        <select value={days} onChange={e => setDays(Number(e.target.value))}
          className="border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-sky-400 outline-none bg-white transition-colors">
          {DAYS_OPTIONS.map(d => <option key={d} value={d}>{d} Days</option>)}
        </select>
        <button type="submit" disabled={loading}
          className="bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-semibold transition-colors">
          {loading ? '⏳ Loading...' : '🔍 Search'}
        </button>
      </form>

      {error && <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-4">⚠️ {error}</div>}

      {data && (
        <>
          <div className="bg-gradient-to-r from-sky-500 to-blue-500 text-white rounded-2xl p-5 mb-5 shadow-md">
            <h2 className="text-xl font-bold">📍 {data.location || location}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
              <div className="bg-white/20 rounded-xl p-3">
                <p className="text-xs text-sky-100">Temperature</p>
                <p className="text-xl font-bold">{data.temperature}°C</p>
              </div>
              <div className="bg-white/20 rounded-xl p-3">
                <p className="text-xs text-sky-100">Humidity</p>
                <p className="text-xl font-bold">{data.humidity}%</p>
              </div>
              <div className="bg-white/20 rounded-xl p-3">
                <p className="text-xs text-sky-100">Rainfall</p>
                <p className="text-xl font-bold">{data.rainfall} mm</p>
              </div>
              <div className="bg-white/20 rounded-xl p-3">
                <p className="text-xs text-sky-100">Wind Speed</p>
                <p className="text-xl font-bold">{data.wind_speed} km/h</p>
              </div>
            </div>
          </div>

          {data.forecast?.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-700 mb-3">📅 Daily Forecast</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
                {data.forecast.map((day, i) => <WeatherCard key={i} day={day} />)}
              </div>
            </div>
          )}
        </>
      )}

      {!data && !loading && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-6xl mb-4">⛅</div>
          <p>Enter a location above to see the weather forecast</p>
        </div>
      )}
    </div>
  )
}
