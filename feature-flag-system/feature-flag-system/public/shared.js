const api = {
  async request(path, options = {}) {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    const response = await fetch(path, { ...options, headers });
    if (response.status === 204) return null;
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Request failed");
    return payload;
  },
  get(path, token) {
    return this.request(path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  },
  post(path, body, token) {
    return this.request(path, {
      method: "POST",
      body: JSON.stringify(body),
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
  },
  patch(path, body, token) {
    return this.request(path, {
      method: "PATCH",
      body: JSON.stringify(body),
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
  },
  delete(path, token) {
    return this.request(path, { method: "DELETE", headers: token ? { Authorization: `Bearer ${token}` } : {} });
  }
};

function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.className = `status ${isError ? "error" : "ok"}`;
}

function readSession(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
