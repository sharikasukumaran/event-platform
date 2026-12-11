
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("accessToken");
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  let data;

  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => ({}));
  } else {
    data = await response.text().catch(() => "");
  }

  if (!response.ok) {
    let message = "Request failed.";

    if (typeof data === "string" && data.trim()) {
      message = data;
    } else if (data.detail) {
      message = data.detail;
    } else if (data.error) {
      message = data.error;
    } else if (data.message) {
      message = data.message;
    } else if (data && typeof data === "object") {
      message = Object.entries(data)
        .map(([field, value]) => {
          const details = Array.isArray(value)
            ? value.join(" ")
            : typeof value === "object"
            ? JSON.stringify(value)
            : String(value);

          return `${field}: ${details}`;
        })
        .join(" | ") || message;
    }

    throw new Error(message);
  }

  return data;
}
