import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Automatically attach authentication and CSRF tokens
api.interceptors.request.use((config) => {
  // JWT authentication
  const token = localStorage.getItem("userToken");

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  // CSRF protection
  const csrfToken = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("csrfToken="))
    ?.split("=")[1];

  const method = config.method?.toLowerCase();
  const protectedMethods = ["post", "put", "patch", "delete"];

  if (protectedMethods.includes(method || "") && csrfToken) {
    config.headers.set("x-csrf-token", decodeURIComponent(csrfToken));
  }

  return config;
});

export default api;