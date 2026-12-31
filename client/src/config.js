// Single source of truth for the backend URL.
// Set VITE_SERVER_URL in client/.env (see client/.env.example).
export const ServerUrl = (
  import.meta.env.VITE_SERVER_URL || "http://localhost:8000"
).replace(/\/+$/, "");
