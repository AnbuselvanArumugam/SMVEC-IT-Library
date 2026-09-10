const rawBackendUrl = import.meta.env.VITE_BACKEND_URL;
const isProd = import.meta.env.PROD;

let resolvedUrl = rawBackendUrl;
if (!resolvedUrl) {
  if (typeof window !== "undefined" && window.location.origin && isProd) {
    resolvedUrl = window.location.origin + "/api/";
  } else {
    resolvedUrl = "http://localhost:5000/api/";
  }
}

// Ensure clean trailing slash
export const Server_URL = resolvedUrl.replace(/\/+$/, '') + '/';


