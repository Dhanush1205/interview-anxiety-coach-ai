const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }

  return response.json();
}

export const api = {
  startInterview: (payload) =>
    request("/interview/start", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  submitAnswer: (payload) =>
    request("/interview/answer", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getFeedback: (sessionId) => request(`/interview/${sessionId}/feedback`),
  calm: (payload) =>
    request("/calm", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  dashboard: () => request("/dashboard"),
};
