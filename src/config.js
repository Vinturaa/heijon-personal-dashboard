/**
 * config.js — Reads all environment variables from .env
 * Vite exposes VITE_* vars via import.meta.env
 * This file is the single source of truth for all configuration.
 */

const config = {
  app: {
    name: import.meta.env.VITE_APP_NAME || 'Heijon',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
  },

  weather: {
    apiKey: import.meta.env.VITE_WEATHER_API_KEY || '',
    defaultCity: import.meta.env.VITE_DEFAULT_CITY || 'Istanbul',
    units: import.meta.env.VITE_WEATHER_UNITS || 'metric',
    lang: import.meta.env.VITE_WEATHER_LANG || 'tr',
    baseUrl: 'https://api.openweathermap.org/data/2.5',
    updateIntervalMs: 30 * 60 * 1000, // 30 minutes
  },

  gmail: {
    clientId: import.meta.env.VITE_GMAIL_CLIENT_ID || '',
    redirectUri: import.meta.env.VITE_GMAIL_REDIRECT_URI || window.location.origin,
    scopes: [
      'https://www.googleapis.com/auth/gmail.readonly',
    ].join(' '),
    discoveryDoc: 'https://www.googleapis.com/discovery/v1/apis/gmail/v1/rest',
    maxResults: 10,
  },

  nasa: {
    apiKey: import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY',
  }
}

export default config
