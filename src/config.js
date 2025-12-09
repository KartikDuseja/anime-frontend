// If we are in production (live), use the Render URL.
// If we are in development (local), use localhost.

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default API_BASE_URL;