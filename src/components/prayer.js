/**
 * prayer.js — Namaz Vakitleri Widget
 * Uses Aladhan API (free, no key required)
 * Default: RS Otomotiv Grubu, Maltepe/İstanbul (lat: 41.0186, lon: 29.0989)
 */

import { db } from '../utils/db.js'

const CACHE_KEY = 'prayer_times_cache'
const LAT = 41.0186
const LON = 29.0989
const CITY_NAME = 'Maltepe, İstanbul'
// Method 13 = Turkey (Diyanet İşleri Başkanlığı)
const METHOD = 13

export function createPrayerWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card prayer-widget'
  card.dataset.widgetId = 'prayer'

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <span>🕌</span> Namaz Vakitleri
      </div>
      <div class="widget-actions">
        <span class="prayer-city-label" style="font-size:10px;color:var(--text-muted);padding-right:4px;">${CITY_NAME}</span>
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body" id="prayer-body" style="padding:12px;">
      <div style="display:flex;align-items:center;justify-content:center;padding:24px;">
        <div class="loading-spinner"></div>
      </div>
    </div>
  `

  const body = card.querySelector('#prayer-body')

  const NAMES = {
    Fajr: 'İmsak / Sabah',
    Sunrise: 'Güneş',
    Dhuhr: 'Öğle',
    Asr: 'İkindi',
    Maghrib: 'Akşam',
    Isha: 'Yatsı',
  }

  const ICONS = {
    Fajr: '🌙',
    Sunrise: '🌅',
    Dhuhr: '☀️',
    Asr: '🌤️',
    Maghrib: '🌇',
    Isha: '🌃',
  }

  function getNextPrayer(timings) {
    const now = new Date()
    const nowMins = now.getHours() * 60 + now.getMinutes()
    const keys = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
    for (const k of keys) {
      const t = timings[k]
      if (!t) continue
      const [h, m] = t.split(':').map(Number)
      if (h * 60 + m > nowMins) return k
    }
    return 'Fajr' // next day
  }

  function renderPrayer(timings) {
    const keys = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
    const nextKey = getNextPrayer(timings)

    body.innerHTML = `
      <div class="prayer-grid">
        ${keys.map(k => {
          const isNext = k === nextKey
          return `
            <div class="prayer-row ${isNext ? 'prayer-next' : ''}">
              <span class="prayer-icon">${ICONS[k]}</span>
              <span class="prayer-name">${NAMES[k]}</span>
              <span class="prayer-time">${timings[k] || '--:--'}</span>
              ${isNext ? '<span class="prayer-badge">Sıradaki</span>' : ''}
            </div>
          `
        }).join('')}
      </div>
    `
  }

  async function loadPrayer() {
    body.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:24px;"><div class="loading-spinner"></div></div>`

    const today = new Date().toISOString().slice(0, 10)

    // Check cache
    try {
      const cached = await db.get(CACHE_KEY)
      if (cached && cached.date === today) {
        renderPrayer(cached.timings)
        return
      }
    } catch (_) {}

    try {
      const res = await fetch(
        `https://api.aladhan.com/v1/timings?latitude=${LAT}&longitude=${LON}&method=${METHOD}`
      )
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      const timings = json.data.timings

      try { await db.set(CACHE_KEY, { date: today, timings }) } catch (_) {}

      renderPrayer(timings)
    } catch (err) {
      body.innerHTML = `
        <div style="text-align:center;padding:20px;color:var(--text-muted);font-size:12px;">
          Namaz vakitleri alınamadı.<br>${err.message}
        </div>
      `
    }
  }

  // Auto refresh every minute to update "next prayer"
  loadPrayer()
  const interval = setInterval(() => {
    db.get(CACHE_KEY).then(cached => {
      if (cached) renderPrayer(cached.timings)
    }).catch(() => {})
  }, 60 * 1000)

  // Cleanup on widget removal
  const observer = new MutationObserver(() => {
    if (!document.contains(card)) {
      clearInterval(interval)
      observer.disconnect()
    }
  })
  observer.observe(document.body, { childList: true, subtree: true })

  return card
}
