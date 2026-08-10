const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:8080";

// ==================== TOKEN STORAGE ====================

export const saveToken = (token) =>
  localStorage.setItem("kisan_token", token);

export const getToken = () =>
  localStorage.getItem("kisan_token");

export const removeToken = () =>
  localStorage.removeItem("kisan_token");

// ==================== FARMER STORAGE ====================

export const saveFarmer = (farmer) =>
  localStorage.setItem("kisan_farmer", JSON.stringify(farmer));

export const getFarmer = () => {
  try {
    return JSON.parse(localStorage.getItem("kisan_farmer"));
  } catch {
    return null;
  }
};

export const removeFarmer = () =>
  localStorage.removeItem("kisan_farmer");

// ==================== COMMON REQUEST ====================

async function request(path, options = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",

    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),

    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: response.statusText,
    }));

    throw new Error(
      error.error ||
        error.message ||
        `Error ${response.status}`
    );
  }

  return response.json();
}

// ==================== OTP API ====================

export const otpAPI = {
  // Send OTP
  send: (email) =>
    request("/api/auth/otp/send", {
      method: "POST",
      body: JSON.stringify({
        email,
      }),
    }),

  // Verify OTP
  verify: (
    email,
    otp,
    name,
    village,
    mobile,
    preferredLanguage
  ) =>
    request("/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({
        email,
        otp,
        name,
        village,
        mobile,
        preferredLanguage,
      }),
    }),
};

// ==================== AUTH API ====================

export const authAPI = {
  // Register
  register: (data) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Login
  login: (data) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ==================== FARMER API ====================

export const farmerAPI = {
  // Get logged-in farmer profile
  getMyProfile: () =>
    request("/farmers/me", {
      method: "GET",
    }),

  // Update logged-in farmer profile
  updateMyProfile: (data) =>
    request("/farmers/me", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// ==================== CHAT API ====================

export const chatAPI = {
  // Send chat message
  send: (
    prompt,
    responseLanguage = "English",
    chatHistory = []
  ) =>
    request("/chat", {
      method: "POST",
      body: JSON.stringify({
        prompt,
        responseLanguage,
        chatHistory,
      }),
    }),

  // Get chat history
  getHistory: () =>
    request("/chat/history", {
      method: "GET",
    }),
};

// ==================== WEATHER API ====================

export const weatherAPI = {
  getForecast: (location, days = 7) =>
    request("/weather", {
      method: "POST",
      body: JSON.stringify({
        location,
        days,
      }),
    }),
};

// ==================== PRICE API ====================

export const priceAPI = {
  predict: (data) =>
    request("/prices", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};