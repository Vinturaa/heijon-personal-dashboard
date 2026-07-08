/**
 * calendar.js — Mini calendar + important dates widget
 */

import { storage } from '../utils/storage.js'
import {
  getDaysInMonth,
  getFirstDayOfMonth,
  getMonthName,
  daysUntil,
  formatRelativeTime,
  isSameDay,
} from '../utils/date-utils.js'
import { addNotification, showToast } from '../services/notification-service.js'

const EVENTS_KEY = 'calendar_events'
const EVENT_COLORS = ['#ff6b9d', '#7c6bff', '#5ebfff', '#ffd166', '#06d6a0', '#ff8c42']

function getEvents() { return storage.get(EVENTS_KEY, []) }
function saveEvents(ev) { storage.set(EVENTS_KEY, ev) }

export function createCalendarWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card calendar-widget wide'
  card.dataset.widgetId = 'calendar'

  const today = new Date()
  let viewYear = today.getFullYear()
  let viewMonth = today.getMonth()
  let selectedDate = null

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        Takvim & Önemli Günler
      </div>
      <div class="widget-actions">
        <button class="widget-action-btn" id="cal-add-event-btn" title="Önemli gün ekle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body" style="display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start">
      <div id="cal-left">
        <div class="mini-calendar">
          <div class="cal-header">
            <button class="cal-nav-btn" id="cal-prev">‹</button>
            <div class="cal-month-year" id="cal-month-year"></div>
            <button class="cal-nav-btn" id="cal-next">›</button>
          </div>
          <div class="cal-grid" id="cal-grid"></div>
        </div>
      </div>
      <div id="cal-right">
        <div class="events-section">
          <h4>Yaklaşan Günler</h4>
          <div id="events-list"></div>
          <button class="add-btn" id="cal-add-event-fab">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Önemli Gün Ekle
          </button>
        </div>
      </div>
    </div>

    <!-- Event Modal -->
    <div class="modal-overlay hidden" id="event-modal">
      <div class="modal-box" style="max-width:420px">
        <div class="modal-header">
          <h2 id="event-modal-title">Önemli Gün Ekle</h2>
          <button class="modal-close" id="event-modal-close">✕</button>
        </div>
        <div class="form-group">
          <label class="form-label">Başlık</label>
          <input type="text" class="form-input" id="event-name-input" placeholder="Doğum günü, Toplantı..." />
        </div>
        <div class="form-group">
          <label class="form-label">Tarih</label>
          <input type="date" class="form-input" id="event-date-input" />
        </div>
        <div class="form-group">
          <label class="form-label">Tekrarlayan (Her yıl)</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:var(--text-secondary)">
            <input type="checkbox" id="event-recurring-input" style="accent-color:var(--accent-1)" />
            Her yıl tekrarla
          </label>
        </div>
        <div class="form-group">
          <label class="form-label">Renk</label>
          <div class="color-options" id="event-color-opts">
            ${EVENT_COLORS.map((c, i) => `<div class="color-opt${i === 0 ? ' selected' : ''}" data-color="${c}" style="background:${c}"></div>`).join('')}
          </div>
        </div>
        <div class="form-footer">
          <button class="btn btn-ghost" id="event-delete-btn" style="margin-right:auto;display:none">🗑 Sil</button>
          <button class="btn btn-secondary" id="event-cancel-btn">İptal</button>
          <button class="btn btn-primary" id="event-save-btn">Kaydet</button>
        </div>
      </div>
    </div>
  `

  let editingEventId = null
  let selectedEventColor = EVENT_COLORS[0]

  const modal = card.querySelector('#event-modal')
  const eventNameInput = card.querySelector('#event-name-input')
  const eventDateInput = card.querySelector('#event-date-input')
  const eventRecurInput = card.querySelector('#event-recurring-input')
  const eventDeleteBtn = card.querySelector('#event-delete-btn')

  function openEventModal(event = null) {
    editingEventId = event?.id || null
    eventNameInput.value = event?.name || ''
    eventDateInput.value = event?.date || ''
    eventRecurInput.checked = event?.recurring || false
    selectedEventColor = event?.color || EVENT_COLORS[0]
    card.querySelector('#event-modal-title').textContent = event ? 'Günü Düzenle' : 'Önemli Gün Ekle'
    eventDeleteBtn.style.display = event ? 'inline-flex' : 'none'
    card.querySelectorAll('#event-color-opts .color-opt').forEach(el => {
      el.classList.toggle('selected', el.dataset.color === selectedEventColor)
    })
    modal.classList.remove('hidden')
    eventNameInput.focus()
  }

  function closeEventModal() {
    modal.classList.add('hidden')
    editingEventId = null
  }

  function renderCalendar() {
    const events = getEvents()
    const headerEl = card.querySelector('#cal-month-year')
    const gridEl = card.querySelector('#cal-grid')

    headerEl.textContent = `${getMonthName(viewMonth)} ${viewYear}`

    const days = getDaysInMonth(viewYear, viewMonth)
    const firstDay = getFirstDayOfMonth(viewYear, viewMonth)
    const DAY_NAMES = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']

    let html = DAY_NAMES.map(d => `<div class="cal-day-name">${d}</div>`).join('')

    // Previous month trailing days
    const prevDays = getDaysInMonth(viewYear, viewMonth - 1)
    for (let i = firstDay - 1; i >= 0; i--) {
      html += `<div class="cal-day other-month">${prevDays - i}</div>`
    }

    for (let d = 1; d <= days; d++) {
      const date = new Date(viewYear, viewMonth, d)
      const isToday = isSameDay(date, today)
      const isSelected = selectedDate && isSameDay(date, selectedDate)
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

      const hasEvent = events.some(ev => {
        if (ev.recurring) {
          const evDate = new Date(ev.date)
          return evDate.getMonth() === viewMonth && evDate.getDate() === d
        }
        return ev.date === dateStr
      })

      const cls = ['cal-day', isToday ? 'today' : '', isSelected ? 'selected' : '', hasEvent ? 'has-event' : ''].filter(Boolean).join(' ')
      html += `<div class="${cls}" data-date="${dateStr}">${d}</div>`
    }

    // Remaining cells
    const total = firstDay + days
    const remaining = total % 7 === 0 ? 0 : 7 - (total % 7)
    for (let i = 1; i <= remaining; i++) {
      html += `<div class="cal-day other-month">${i}</div>`
    }

    gridEl.innerHTML = html

    gridEl.querySelectorAll('.cal-day:not(.other-month)').forEach(el => {
      el.addEventListener('click', () => {
        selectedDate = new Date(el.dataset.date)
        renderCalendar()
        // Pre-fill date in event modal if added after selection
        eventDateInput.value = el.dataset.date
      })
    })
  }

  function renderEvents() {
    const events = getEvents()
    const listEl = card.querySelector('#events-list')

    if (!events.length) {
      listEl.innerHTML = `<div class="text-muted text-sm" style="padding:12px 0">Henüz önemli gün yok</div>`
      return
    }

    // Compute days until for each event (handle recurring)
    const withDays = events.map(ev => {
      let targetDate = ev.date
      if (ev.recurring) {
        const evDate = new Date(ev.date)
        const thisYear = new Date(today.getFullYear(), evDate.getMonth(), evDate.getDate())
        const nextYear = new Date(today.getFullYear() + 1, evDate.getMonth(), evDate.getDate())
        targetDate = thisYear >= today ? thisYear.toISOString().slice(0, 10) : nextYear.toISOString().slice(0, 10)
      }
      return { ...ev, targetDate, days: daysUntil(targetDate) }
    }).sort((a, b) => a.days - b.days)

    // Check for upcoming (within 3 days) and push notifications
    withDays.filter(ev => ev.days >= 0 && ev.days <= 3).forEach(ev => {
      addNotification({
        id: `event_${ev.id}_${ev.days}`,
        type: 'event',
        title: `📅 ${ev.name}`,
        subtitle: ev.days === 0 ? 'Bugün!' : `${ev.days} gün sonra`,
      })
    })

    listEl.innerHTML = withDays.map(ev => {
      const dayClass = ev.days <= 3 ? 'soon' : ev.days <= 14 ? 'upcoming' : 'future'
      const dayLabel = ev.days < 0 ? `${Math.abs(ev.days)}g önce` : ev.days === 0 ? 'Bugün!' : `${ev.days}g`
      return `
        <div class="event-item" data-id="${ev.id}">
          <div class="event-dot" style="background:${ev.color || EVENT_COLORS[0]}"></div>
          <span class="event-name">${escHtml(ev.name)}</span>
          <span class="event-date">${ev.targetDate}</span>
          <span class="event-days-left ${dayClass}">${dayLabel}</span>
        </div>
      `
    }).join('')

    listEl.querySelectorAll('.event-item').forEach(el => {
      el.addEventListener('click', () => {
        const event = getEvents().find(e => e.id === el.dataset.id)
        if (event) openEventModal(event)
      })
    })
  }

  // Color selection
  card.querySelector('#event-color-opts').addEventListener('click', e => {
    const opt = e.target.closest('.color-opt')
    if (!opt) return
    selectedEventColor = opt.dataset.color
    card.querySelectorAll('#event-color-opts .color-opt').forEach(el => el.classList.remove('selected'))
    opt.classList.add('selected')
  })

  // Save event
  card.querySelector('#event-save-btn').addEventListener('click', () => {
    const name = eventNameInput.value.trim()
    const date = eventDateInput.value
    if (!name || !date) { showToast('İsim ve tarih gerekli', 'warning'); return }

    const events = getEvents()
    const now = new Date().toISOString()

    if (editingEventId) {
      const idx = events.findIndex(e => e.id === editingEventId)
      if (idx > -1) events[idx] = { ...events[idx], name, date, recurring: eventRecurInput.checked, color: selectedEventColor, updatedAt: now }
    } else {
      events.push({ id: crypto.randomUUID(), name, date, recurring: eventRecurInput.checked, color: selectedEventColor, createdAt: now })
    }

    saveEvents(events)
    closeEventModal()
    renderCalendar()
    renderEvents()
    showToast('Önemli gün kaydedildi', 'success')
  })

  eventDeleteBtn.addEventListener('click', () => {
    if (!editingEventId) return
    saveEvents(getEvents().filter(e => e.id !== editingEventId))
    closeEventModal()
    renderCalendar()
    renderEvents()
    showToast('Önemli gün silindi', 'info')
  })

  card.querySelector('#event-cancel-btn').addEventListener('click', closeEventModal)
  card.querySelector('#event-modal-close').addEventListener('click', closeEventModal)
  modal.addEventListener('click', e => { if (e.target === modal) closeEventModal() })

  const openAdd = () => {
    eventDateInput.value = selectedDate ? selectedDate.toISOString().slice(0, 10) : ''
    openEventModal()
  }
  card.querySelector('#cal-add-event-btn').addEventListener('click', openAdd)
  card.querySelector('#cal-add-event-fab').addEventListener('click', openAdd)

  // Navigation
  card.querySelector('#cal-prev').addEventListener('click', () => {
    viewMonth--
    if (viewMonth < 0) { viewMonth = 11; viewYear-- }
    renderCalendar()
  })

  card.querySelector('#cal-next').addEventListener('click', () => {
    viewMonth++
    if (viewMonth > 11) { viewMonth = 0; viewYear++ }
    renderCalendar()
  })

  renderCalendar()
  renderEvents()

  return card
}

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
