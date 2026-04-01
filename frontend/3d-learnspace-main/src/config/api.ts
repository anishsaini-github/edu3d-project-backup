// API Configuration
// Use environment variable for API base URL, fallback to localhost for development
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// Helper function to construct API URLs
export const getApiUrl = (path: string) => `${API_BASE_URL}${path}`;
