/**
 * chronometer.js — Stopwatch / Kronometre Widget
 */

import { db } from '../utils/db.js'

const STORE_KEY = 'chronometer_state'

export function createChronometerWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card chron-widget'
  card.dataset.widgetId = 'chronometer'

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <span>⏱️</span> Kronometre
      </div>
      <div class="widget-actions">
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body" style="display:flex;flex-direction:column;align-items:center;gap:16px;padding:20px;">
      <div id="chron-display" class="chron-display">00:00:00</div>
      <div style="display:flex;gap:10px;">
        <button id="chron-start" class="chron-btn chron-start">▶ Başlat</button>
        <button id="chron-lap" class="chron-btn chron-lap" disabled>◎ Tur</button>
        <button id="chron-reset" class="chron-btn chron-reset">↺ Sıfırla</button>
      </div>
      <div id="chron-laps" class="chron-laps"></div>
    </div>
  `

  const display = card.querySelector('#chron-display')
  const startBtn = card.querySelector('#chron-start')
  const lapBtn = card.querySelector('#chron-lap')
  const resetBtn = card.querySelector('#chron-reset')
  const lapsDiv = card.querySelector('#chron-laps')

  let elapsed = 0       // ms accumulated
  let startTime = null  // Date.now() when last started
  let running = false
  let raf = null
  let laps = []

  function pad(n, len = 2) {
    return String(Math.floor(n)).padStart(len, '0')
  }

  function formatTime(ms) {
    const h = Math.floor(ms / 3600000)
    const m = Math.floor((ms % 3600000) / 60000)
    const s = Math.floor((ms % 60000) / 1000)
    return `${pad(h)}:${pad(m)}:${pad(s)}`
  }

  function tick() {
    const now = Date.now()
    const current = elapsed + (now - startTime)
    display.innerHTML = formatTime(current)
    raf = requestAnimationFrame(tick)
  }

  function saveState() {
    db.set(STORE_KEY, { elapsed, running: false, laps })
  }

  async function loadState() {
    try {
      const state = await db.get(STORE_KEY)
      if (state) {
        elapsed = state.elapsed || 0
        laps = state.laps || []
        display.innerHTML = formatTime(elapsed)
        renderLaps()
      }
    } catch (_) { }
  }

  function renderLaps() {
    if (!laps.length) { lapsDiv.innerHTML = ''; return }
    lapsDiv.innerHTML = laps.map((l, i) => `
      <div class="chron-lap-row">
        <span class="chron-lap-num">Tur ${i + 1}</span>
        <span class="chron-lap-time">${l.display}</span>
      </div>
    `).join('')
  }

  startBtn.addEventListener('click', () => {
    if (!running) {
      running = true
      startTime = Date.now()
      startBtn.textContent = '⏸ Durdur'
      startBtn.classList.add('active')
      lapBtn.disabled = false
      raf = requestAnimationFrame(tick)
    } else {
      running = false
      elapsed += Date.now() - startTime
      cancelAnimationFrame(raf)
      startBtn.textContent = '▶ Başlat'
      startBtn.classList.remove('active')
      lapBtn.disabled = true
      display.innerHTML = formatTime(elapsed)
      saveState()
    }
  })

  lapBtn.addEventListener('click', () => {
    if (!running) return
    const current = elapsed + (Date.now() - startTime)
    laps.push({ ms: current, display: formatTime(current).replace(/<[^>]+>/g, '') })
    renderLaps()
  })

  resetBtn.addEventListener('click', () => {
    running = false
    cancelAnimationFrame(raf)
    elapsed = 0
    laps = []
    startTime = null
    startBtn.textContent = '▶ Başlat'
    startBtn.classList.remove('active')
    lapBtn.disabled = true
    display.innerHTML = '00:00:00'
    lapsDiv.innerHTML = ''
    saveState()
  })

  loadState()

  return card
}
