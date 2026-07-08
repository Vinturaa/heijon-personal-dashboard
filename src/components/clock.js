/**
 * clock.js — Real-time clock + date widget
 */

import { formatTimeWithSeconds, formatDate, getDayName } from '../utils/date-utils.js'

export function createClockWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card clock-widget'
  card.dataset.widgetId = 'clock'
  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Saat & Tarih
      </div>
      <div class="widget-actions">
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body">
      <div class="clock-time" id="clock-time">
        <span id="clock-h">00</span><span class="colon">:</span><span id="clock-m">00</span>
      </div>
      <div class="clock-seconds" id="clock-s">00</div>
      <div class="clock-date" id="clock-date"></div>
      <div class="clock-day" id="clock-day"></div>
    </div>
  `

  function tick() {
    const { h, m, s } = formatTimeWithSeconds()
    card.querySelector('#clock-h').textContent = h
    card.querySelector('#clock-m').textContent = m
    card.querySelector('#clock-s').textContent = s
    card.querySelector('#clock-date').textContent = formatDate()
    card.querySelector('#clock-day').textContent = getDayName()
  }

  tick()
  const interval = setInterval(tick, 1000)

  // Also update header mini-clock
  function updateHeaderClock() {
    const el = document.getElementById('header-clock')
    if (el) {
      const { h, m } = formatTimeWithSeconds()
      el.textContent = `${h}:${m}`
    }
  }
  updateHeaderClock()
  setInterval(updateHeaderClock, 1000)

  card._cleanup = () => clearInterval(interval)
  return card
}
