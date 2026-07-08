/**
 * storage.js — localStorage wrapper with JSON serialization
 * All existing widgets continue using storage.get/set synchronously.
 * The db.js (IndexedDB) is used separately by widgets that need async persistence.
 */

const PREFIX = 'heijon_'

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw !== null ? JSON.parse(raw) : fallback
    } catch {
      return fallback
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
      return true
    } catch {
      console.error('[Heijon] Storage write failed for key:', key)
      return false
    }
  },

  remove(key) {
    localStorage.removeItem(PREFIX + key)
  },

  clear() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX))
      .forEach(k => localStorage.removeItem(k))
  },
}
