const API_BASE_URL = "http://localhost:3000/api";
const TOKEN_KEY = "insurance_token";
const USER_KEY = "insurance_user";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}

function setSession({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem("token", token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("token");
  localStorage.removeItem(USER_KEY);
}

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token") || getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.message || "Ошибка запроса");
    }

    return data;
  } catch (error) {
    console.error("API request failed:", error);
    throw new Error("Не удалось подключиться к серверу. Проверьте backend.");
  }
}

window.insuranceApi = {
  getToken,
  getCurrentUser,
  setSession,
  clearSession,
  request: apiRequest,
  login: (payload) => apiRequest("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload) => apiRequest("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  services: () => apiRequest("/services"),
  service: (id) => apiRequest(`/services/${id}`),
  createApplication: (payload) => apiRequest("/applications", { method: "POST", body: JSON.stringify(payload) }),
  myApplications: () => apiRequest("/applications/my"),
  myPolicies: () => apiRequest("/policies/my"),
  profile: () => apiRequest("/users/profile"),
  contact: (payload) => apiRequest("/contacts", { method: "POST", body: JSON.stringify(payload) }),
  adminDashboard: () => apiRequest("/admin/dashboard"),
  adminStats: () => apiRequest("/admin/stats"),
  adminUsers: () => apiRequest("/admin/users"),
  adminApplications: () => apiRequest("/admin/applications"),
  adminPolicies: () => apiRequest("/admin/policies"),
  adminServices: () => apiRequest("/services"),
  approveApplication: (id) =>
    apiRequest(`/admin/applications/${id}/approve`, {
      method: "PUT"
    }),
  rejectApplication: (id, rejection_reason) =>
    apiRequest(`/admin/applications/${id}/reject`, {
      method: "PUT",
      body: JSON.stringify({ rejection_reason })
    }),
  blockUser: (id) =>
    apiRequest(`/admin/users/${id}/block`, {
      method: "PUT"
    }),
  unblockUser: (id) =>
    apiRequest(`/admin/users/${id}/unblock`, {
      method: "PUT"
    }),
  updatePolicyStatus: (id, status) =>
    apiRequest(`/admin/policies/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status })
    }),
  updateApplicationStatus: (id, status, rejectionReason = null) =>
    apiRequest(`/applications/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, rejectionReason })
    })
};
