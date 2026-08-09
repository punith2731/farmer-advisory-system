import { useState } from 'react'
import { priceAPI } from '../services/api'

const CROPS = ['Wheat', 'Rice', 'Maize', 'Cotton', 'Soybean', 'Tomato', 'Onion', 'Potato', 'Groundnut', 'Sugarcane', 'Brinjal', 'Bajra', 'Mustard', 'Moong Dal', 'Tur Dal']
const MANDIS = ['Delhi', 'Ahmedabad', 'Bhopal', 'Chikmagalur', 'Guwahati', 'Hyderabad', 'Indore', 'Jaipur', 'Kanpur', 'Lucknow', 'Nagpur']

export default function PricePage() {
  const [form, setForm] = useState({ crop: 'Wheat', mandi: 'Delhi', location: 'Haryana', current_price: '', quantity: '', days: 7 })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const predict = async (e) => {
    e.preventDefault()
    if (!form.current_price || !form.quantity) { setError('Enter current price and quantity'); return }
    setError(''); setLoading(true); setResult(null)
    try {
      const res = await priceAPI.predict({ ...form, current_price: Number(form.current_price), quantity: Number(form.quantity) })
      setResult(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const changeColor = result?.price_change_percent > 0 ? 'text-green-600' : 'text-red-500'
  const recBg = result?.recommendation?.toLowerCase().includes('hold')
    ? 'bg-amber-50 border-amber-200 text-amber-800'
    : 'bg-green-50 border-green-200 text-green-800'

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📈 Price Prediction</h1>
        <p className="text-gray-500 text-sm mt-1">Historical-data forecast with an expected range for your selected mandi</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Form */}
        <form onSubmit={predict} className="bg-white rounded-2xl border border-amber-100 shadow-sm p-5 space-y-4">
          <h3 className="font-semibold text-gray-700">Crop Details</h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Crop</label>
              <select value={form.crop} onChange={e => set('crop', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 focus:border-amber-400 outline-none bg-white text-sm">
                {CROPS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Mandi</label>
              <select value={form.mandi} onChange={e => set('mandi', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 focus:border-amber-400 outline-none bg-white text-sm">
                {MANDIS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-500 mb-1 block">Your Location / State</label>
            <input value={form.location} onChange={e => set('location', e.target.value)}
              placeholder="e.g. Haryana"
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 focus:border-amber-400 outline-none text-sm transition-colors" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Current Price (₹/qtl)</label>
              <input type="number" value={form.current_price} onChange={e => set('current_price', e.target.value)}
                placeholder="2000"
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 focus:border-amber-400 outline-none text-sm transition-colors" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Quantity (quintals)</label>
              <input type="number" value={form.quantity} onChange={e => set('quantity', e.target.value)}
                placeholder="100"
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 focus:border-amber-400 outline-none text-sm transition-colors" />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-500 mb-1 block">Forecast Days</label>
            <div className="flex gap-2">
              {[7, 14, 30].map(d => (
                <button type="button" key={d} onClick={() => set('days', d)}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium border-2 transition-colors ${
                    form.days === d ? 'bg-amber-500 border-amber-500 text-white' : 'border-gray-200 text-gray-600 hover:border-amber-300'
                  }`}>
                  {d} days
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">⚠️ {error}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors">
            {loading ? '⏳ Predicting...' : '🔮 Predict Price'}
          </button>
        </form>

        {/* Result */}
        <div>
          {result ? (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h3 className="font-semibold text-gray-700 mb-4">📊 Price Forecast</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400">Current Price</p>
                    <p className="text-2xl font-bold text-gray-800">₹{result.current_price?.toLocaleString()}</p>
                    <p className="text-xs text-gray-400">per quintal</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400">Predicted Price</p>
                    <p className="text-2xl font-bold text-green-700">₹{result.predicted_price?.toLocaleString()}</p>
                    <p className={`text-xs font-medium ${changeColor}`}>
                      {result.price_change_percent > 0 ? '▲' : '▼'} {Math.abs(result.price_change_percent)}%
                    </p>
                  </div>
                </div>

                <div className="mt-4 bg-amber-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400">Expected Revenue</p>
                  <p className="text-2xl font-bold text-amber-700">₹{result.expected_revenue?.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">for {form.quantity} quintals</p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-sky-100 bg-sky-50 p-3"><p className="text-xs text-sky-600">Expected range</p><p className="mt-1 text-sm font-bold text-sky-800">₹{result.lower_price?.toLocaleString()} – ₹{result.upper_price?.toLocaleString()}</p><p className="text-xs text-sky-600">per quintal</p></div>
                  <div className="rounded-xl border border-violet-100 bg-violet-50 p-3"><p className="text-xs text-violet-600">Model confidence</p><p className="mt-1 text-xl font-bold text-violet-800">{result.confidence}%</p><p className="text-xs text-violet-600">{result.forecast_days}-day horizon</p></div>
                </div>
                <p className="mt-4 text-xs leading-5 text-gray-400">Source: {result.data_source}. Forecasts are estimates—not a guarantee. Check local demand, crop quality, transport and storage costs before selling.</p>
              </div>

              <div className={`border-2 rounded-2xl p-5 ${recBg}`}>
                <p className="text-xs font-medium uppercase tracking-wide mb-1 opacity-60">Recommendation</p>
                <p className="font-bold text-lg">{result.recommendation}</p>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 rounded-2xl border border-amber-100 p-8 h-full flex flex-col items-center justify-center text-center">
              <div className="text-6xl mb-4">📈</div>
              <p className="text-amber-700 font-medium">Fill the form to get a price prediction</p>
              <p className="text-amber-500 text-sm mt-1">AI-powered mandi price forecast</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
