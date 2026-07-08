/**
 * pomodoro.js — Pomodoro timer widget
 */

import { showToast, addNotification } from '../services/notification-service.js'

const PHASES = {
  work:       { label: 'Çalışma', duration: 25 * 60, color: '#ff6b6b' },
  short_break:{ label: 'Kısa Mola', duration: 5 * 60,  color: '#06d6a0' },
  long_break: { label: 'Uzun Mola', duration: 15 * 60, color: '#5ebfff' },
}

export function createPomodoroWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card pomodoro-widget'
  card.dataset.widgetId = 'pomodoro'

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <span>🍅</span>
        Pomodoro
      </div>
      <div class="widget-actions">
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body">
      <div class="pomodoro-display">
        <div class="pomodoro-ring">
          <svg width="100" height="100" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="pomGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#ff6b9d"/>
                <stop offset="100%" style="stop-color:#ffd166"/>
              </linearGradient>
            </defs>
            <circle class="ring-bg"   cx="50" cy="50" r="45"/>
            <circle class="ring-prog" cx="50" cy="50" r="45" id="pom-ring-circle" stroke-dasharray="283" stroke-dashoffset="0"/>
          </svg>
          <div class="pomodoro-time-text" id="pom-time">25:00</div>
        </div>
        <div class="pomodoro-phase" id="pom-phase">ÇALIŞMA</div>
        <div class="pomo-sessions" id="pom-sessions">
          <div class="pomo-dot" data-idx="0"></div>
          <div class="pomo-dot" data-idx="1"></div>
          <div class="pomo-dot" data-idx="2"></div>
          <div class="pomo-dot" data-idx="3"></div>
        </div>
        <div class="pomodoro-controls">
          <button class="btn btn-secondary btn-sm btn-icon" id="pom-reset" title="Sıfırla">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.27"/></svg>
          </button>
          <button class="btn btn-primary" id="pom-toggle" style="min-width:88px">
            ▶ Başlat
          </button>
          <button class="btn btn-secondary btn-sm btn-icon" id="pom-skip" title="Atla">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
          </button>
        </div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:4px" id="pom-total"></div>
      </div>
    </div>
  `

  let phaseKey = 'work'
  let timeLeft = PHASES.work.duration
  let running = false
  let intervalId = null
  let sessionsCompleted = 0
  let totalFocusSeconds = 0

  const timeEl   = card.querySelector('#pom-time')
  const phaseEl  = card.querySelector('#pom-phase')
  const ringEl   = card.querySelector('#pom-ring-circle')
  const toggleBtn = card.querySelector('#pom-toggle')
  const resetBtn  = card.querySelector('#pom-reset')
  const skipBtn   = card.querySelector('#pom-skip')
  const dotsEls   = card.querySelectorAll('.pomo-dot')
  const totalEl   = card.querySelector('#pom-total')

  const CIRCUMFERENCE = 2 * Math.PI * 45 // ≈ 283

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  function updateRing() {
    const total = PHASES[phaseKey].duration
    const progress = timeLeft / total
    const offset = CIRCUMFERENCE * (1 - progress)
    ringEl.style.strokeDashoffset = offset
  }

  function updateDots() {
    dotsEls.forEach((dot, i) => {
      dot.classList.toggle('done', i < sessionsCompleted % 4)
    })
  }

  function updateUI() {
    timeEl.textContent = formatTime(timeLeft)
    phaseEl.textContent = PHASES[phaseKey].label.toUpperCase()
    updateRing()
    updateDots()
    const hrs = Math.floor(totalFocusSeconds / 3600)
    const mins = Math.floor((totalFocusSeconds % 3600) / 60)
    totalEl.textContent = totalFocusSeconds > 0 ? `Toplam odak: ${hrs > 0 ? hrs + 's ' : ''}${mins}dk` : ''
  }

  function nextPhase() {
    running = false
    clearInterval(intervalId)

    if (phaseKey === 'work') {
      sessionsCompleted++
      totalFocusSeconds += PHASES.work.duration
      const isLongBreak = sessionsCompleted % 4 === 0
      phaseKey = isLongBreak ? 'long_break' : 'short_break'
      const label = isLongBreak ? 'Uzun Mola' : 'Kısa Mola'
      showToast(`🍅 Pomodoro tamamlandı! ${label} zamanı.`, 'success', 6000)
      addNotification({ type: 'alarm', title: '🍅 Pomodoro', subtitle: `${label} zamanı — ${sessionsCompleted}. seans` })
    } else {
      phaseKey = 'work'
      showToast('⏱ Mola bitti! Çalışmaya devam.', 'info', 4000)
    }

    timeLeft = PHASES[phaseKey].duration
    toggleBtn.textContent = '▶ Başlat'
    updateUI()
  }

  function tick() {
    timeLeft--
    if (timeLeft <= 0) {
      nextPhase()
    } else {
      updateUI()
    }
  }

  toggleBtn.addEventListener('click', () => {
    running = !running
    if (running) {
      intervalId = setInterval(tick, 1000)
      toggleBtn.textContent = '⏸ Duraklat'
    } else {
      clearInterval(intervalId)
      toggleBtn.textContent = '▶ Devam Et'
    }
  })

  resetBtn.addEventListener('click', () => {
    running = false
    clearInterval(intervalId)
    timeLeft = PHASES[phaseKey].duration
    toggleBtn.textContent = '▶ Başlat'
    updateUI()
  })

  skipBtn.addEventListener('click', nextPhase)

  updateUI()
  card._cleanup = () => clearInterval(intervalId)
  return card
}
