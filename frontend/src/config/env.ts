// Centralized Frontend Configuration
// Read from environment variables with safe fallbacks

interface AppConfig {
  apiBaseUrl: string;
  demoMode: boolean;
  appName: string;
  region: string;
}

export const env: AppConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  demoMode: import.meta.env.VITE_DEMO_MODE !== 'false',
  appName: 'SENTINEL-NER',
  region: 'North Eastern Region of India',
};
