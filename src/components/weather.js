/**
 * weather.js — Weather widget component
 */

import { fetchWeather } from '../services/weather-service.js'
import { storage } from '../utils/storage.js'
import config from '../config.js'
import { getDayName } from '../utils/date-utils.js'

export function createWeatherWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card weather-widget'
  card.dataset.widgetId = 'weather'

  const savedCity = storage.get('weather_city', config.weather.defaultCity)

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <span>🌤</span>
        Hava Durumu
      </div>
      <div class="widget-actions">
        <button class="widget-action-btn" id="weather-city-btn" title="Şehir değiştir">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
        </button>
        <button class="widget-action-btn" id="weather-refresh-btn" title="Yenile">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        </button>
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body" id="weather-body">
      <div style="display:flex;align-items:center;justify-content:center;padding:32px 0;">
        <div class="loading-spinner"></div>
      </div>
    </div>

    <!-- City change modal -->
    <div class="modal-overlay hidden" id="weather-city-modal">
      <div class="modal-box" style="max-width:360px">
        <div class="modal-header">
          <h2>Şehir Değiştir</h2>
          <button class="modal-close" id="weather-city-modal-close">✕</button>
        </div>
        <div class="form-group">
          <label class="form-label">Şehir Adı</label>
          <input type="text" class="form-input" id="weather-city-input" placeholder="İstanbul, Ankara, İzmir..." value="${savedCity}" />
        </div>
        <div class="form-footer">
          <button class="btn btn-primary btn-full" id="weather-city-save">Kaydet</button>
        </div>
      </div>
    </div>
  `

  let currentCity = savedCity

  async function loadWeather(city) {
    const body = card.querySelector('#weather-body')
    body.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:32px 0;"><div class="loading-spinner"></div></div>`

    const data = await fetchWeather(city)
    renderWeather(data, body)

    // Update auto-refresh
    if (card._weatherTimer) clearTimeout(card._weatherTimer)
    card._weatherTimer = setTimeout(() => loadWeather(currentCity), config.weather.updateIntervalMs)
  }

  function renderWeather(data, body) {
    const days = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']

    body.innerHTML = `
      ${data.isMock ? '<div style="font-size:11px;color:var(--color-warning);text-align:center;margin-bottom:12px;">⚠️ Demo veri — API anahtarı ekleyin</div>' : ''}
      <div class="weather-main">
        <div class="weather-icon-wrap">${data.icon}</div>
        <div>
          <div class="weather-temp">${data.temp}<sup>°C</sup></div>
          <div class="weather-city">${data.city}</div>
          <div class="weather-desc">${data.desc}</div>
          <div class="weather-feels">Hissedilen: ${data.feelsLike}°C</div>
        </div>
      </div>
      <div class="weather-details">
        <div class="weather-detail-item">
          <span class="label">💧 Nem</span>
          <span class="value">%${data.humidity}</span>
        </div>
        <div class="weather-detail-item">
          <span class="label">💨 Rüzgar</span>
          <span class="value">${data.wind} km/s</span>
        </div>
        <div class="weather-detail-item">
          <span class="label">👁 Görüş</span>
          <span class="value">${data.visibility ?? '—'} km</span>
        </div>
      </div>
      <div class="weather-forecast">
        ${data.forecast.map((d, i) => {
          const dayDate = d.date ? new Date(d.date) : new Date(Date.now() + i * 86400000)
          return `
            <div class="forecast-day">
              <span class="day-name">${days[dayDate.getDay()] || ['Bug','Yar','Öbg','4g','5g'][i]}</span>
              <span class="day-icon">${d.icon}</span>
              <span class="day-temp">${d.tempMax}°</span>
              <span class="day-min">${d.tempMin}°</span>
            </div>
          `
        }).join('')}
      </div>
    `
  }

  // City modal
  card.querySelector('#weather-city-btn').addEventListener('click', () => {
    card.querySelector('#weather-city-modal').classList.remove('hidden')
    card.querySelector('#weather-city-input').focus()
  })

  card.querySelector('#weather-city-modal-close').addEventListener('click', () => {
    card.querySelector('#weather-city-modal').classList.add('hidden')
  })

  card.querySelector('#weather-city-save').addEventListener('click', () => {
    const newCity = card.querySelector('#weather-city-input').value.trim()
    if (!newCity) return
    currentCity = newCity
    storage.set('weather_city', newCity)
    card.querySelector('#weather-city-modal').classList.add('hidden')
    loadWeather(newCity)
  })

  card.querySelector('#weather-city-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') card.querySelector('#weather-city-save').click()
  })

  card.querySelector('#weather-refresh-btn').addEventListener('click', () => {
    localStorage.removeItem('weather_cache')
    loadWeather(currentCity)
  })

  loadWeather(currentCity)
  return card
}
