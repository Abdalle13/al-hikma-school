import axios from "axios";

const FALLBACK_API_URL = "https://al-hikma-school-o2h3.vercel.app/api";

function resolveApiBaseUrl() {
  if (import.meta.env.PROD && typeof window !== "undefined" && window.location.hostname.endsWith("netlify.app")) {
    return "/api";
  }
  const envUrl = (import.meta.env.VITE_API_URL || FALLBACK_API_URL).trim().replace(/\/+$/, "");
  return envUrl;
}

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 30000,
});

// attach the stored token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Retry against direct Vercel API if /api proxy returns HTML (SPA fallback), 404, or network error
api.interceptors.response.use(
  (response) => {
    const config = response?.config;
    const isHtmlFallback =
      typeof response?.data === "string" &&
      response.data.trim().toLowerCase().startsWith("<!doctype");

    if (
      import.meta.env.PROD &&
      isHtmlFallback &&
      config &&
      !config._retriedDirect &&
      config.baseURL === "/api"
    ) {
      config._retriedDirect = true;
      config.baseURL = FALLBACK_API_URL;
      return api.request(config);
    }
    return response;
  },
  async (error) => {
    const config = error?.config;
    if (
      import.meta.env.PROD &&
      config &&
      !config._retriedDirect &&
      (!error.response || error.response.status === 404) &&
      config.baseURL === "/api"
    ) {
      config._retriedDirect = true;
      config.baseURL = FALLBACK_API_URL;
      return api.request(config);
    }

    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);

// pulls the useful message out of an axios error
export function apiError(err, fallback = "Something went wrong") {
  return err?.response?.data?.message || err?.message || fallback;
}

// downloads a file from an authenticated api endpoint (e.g. a pdf)
export async function downloadFile(path, filename) {
  const res = await api.get(path, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default api;
