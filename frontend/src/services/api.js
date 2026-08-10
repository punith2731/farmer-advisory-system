const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
export const saveToken   = (t) => localStorage.setItem('kisan_token', t)
export const getToken    = ()  => localStorage.getItem('kisan_token')
export const removeToken = ()  => localStorage.removeItem('kisan_token')
export const saveFarmer  = (f) => localStorage.setItem('kisan_farmer', JSON.stringify(f))
export const getFarmer   = ()  => { try { return JSON.parse(localStorage.getItem('kisan_farmer')) } catch { return null } }
export const removeFarmer= ()  => localStorage.removeItem('kisan_farmer')

async function request(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || `Error ${res.status}`)
  }
  return res.json()
}

export const otpAPI = {
  send:   (email) => request("/api/auth/otp/send", { method: 'POST', body: JSON.stringify({ email }) }),
  verify: (email, otp, name, village, mobile, preferredLanguage) =>
    request('/auth/otp/verify', { method: 'POST', body: JSON.stringify({ email, otp, name, village, mobile, preferredLanguage }) }),
}

export const authAPI = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login:    (data) => request('/auth/login',    { method: 'POST', body: JSON.stringify(data) }),
}

export const farmerAPI = {
  getMyProfile:    ()     => request('/farmers/me'),
  updateMyProfile: (data) => request('/farmers/me', { method: 'PUT', body: JSON.stringify(data) }),
}

export const chatAPI = {
  send: (prompt, responseLanguage = 'English', chatHistory = []) =>
    request('/chat', { method: 'POST', body: JSON.stringify({ prompt, responseLanguage, chatHistory }) }),
  getHistory: () => request('/chat/history'),
}

export const weatherAPI = {
  getForecast: (location, days = 7) =>
    request('/weather', { method: 'POST', body: JSON.stringify({ location, days }) }),
}

export const priceAPI = {
  predict: (data) => request('/prices', { method: 'POST', body: JSON.stringify(data) }),
}
