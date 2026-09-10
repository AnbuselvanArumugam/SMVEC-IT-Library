const rawBackendUrl = import.meta.env.VITE_BACKEND_URL;
const isProd = import.meta.env.PROD;

if (!rawBackendUrl && isProd) {
  console.warn(
    "[SMVEC Library Portal] Notice: VITE_BACKEND_URL environment variable is not defined in this deployment. " +
    "API requests will fall back to local relative endpoints or embedded offline library data. " +
    "To connect your deployed backend, set VITE_BACKEND_URL in your Vercel Project Settings."
  );
}

// Ensure clean trailing slash
export const Server_URL = (rawBackendUrl || 'http://localhost:5000/').replace(/\/+$/, '') + '/';

