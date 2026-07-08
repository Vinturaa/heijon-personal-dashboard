/**
 * alarm.js — Alarm widget component
 */

import {
  getAlarms,
  addAlarm,
  updateAlarm,
  deleteAlarm,
  startAlarmChecker,
} from '../services/alarm-service.js'
import { showToast } from '../services/notification-service.js'

const REPEAT_LABELS = {
  none: 'Bir kez',
  daily: 'Her gün',
  weekdays: 'Hafta içi',
}

export function createAlarmWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card alarm-widget'
  card.dataset.widgetId = 'alarm'

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M6.38 18.7 4 21"/><path d="M17.64 18.67 20 21"/><polyline points="12 9 12 13 14.5 15"/></svg>
        Alarm
      </div>
      <div class="widget-actions">
        <button class="widget-action-btn" id="alarm-add-btn" title="Alarm ekle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body">
      <div class="alarm-list" id="alarm-list"></div>
      <button class="add-btn" id="alarm-add-fab">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Alarm Ekle
      </button>
    </div>

    <!-- Alarm Modal -->
    <div class="modal-overlay hidden" id="alarm-modal">
      <div class="modal-box" style="max-width:400px">
        <div class="modal-header">
          <h2>Alarm Ekle</h2>
          <button class="modal-close" id="alarm-modal-close">✕</button>
        </div>
        <div class="form-group">
          <label class="form-label">Saat</label>
          <input type="time" class="form-input" id="alarm-time-input" />
        </div>
        <div class="form-group">
          <label class="form-label">Etiket</label>
          <input type="text" class="form-input" id="alarm-label-input" placeholder="Sabah alarmı..." />
        </div>
        <div class="form-group">
          <label class="form-label">Tekrar</label>
          <select class="form-select" id="alarm-repeat-input">
            <option value="none">Bir kez</option>
            <option value="daily">Her gün</option>
            <option value="weekdays">Hafta içi (Pzt-Cum)</option>
          </select>
        </div>
        <div class="form-footer">
          <button class="btn btn-secondary" id="alarm-cancel-btn">İptal</button>
          <button class="btn btn-primary" id="alarm-save-btn">Kaydet</button>
        </div>
      </div>
    </div>
  `

  const modal = card.querySelector('#alarm-modal')
  const timeInput = card.querySelector('#alarm-time-input')
  const labelInput = card.querySelector('#alarm-label-input')
  const repeatInput = card.querySelector('#alarm-repeat-input')

  function openModal() {
    // Default to 30 min from now
    const d = new Date(Date.now() + 30 * 60000)
    timeInput.value = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
    labelInput.value = ''
    repeatInput.value = 'none'
    modal.classList.remove('hidden')
    timeInput.focus()
  }

  function closeModal() { modal.classList.add('hidden') }

  function render() {
    const alarms = getAlarms()
    const list = card.querySelector('#alarm-list')

    if (!alarms.length) {
      list.innerHTML = `<div class="text-muted text-sm" style="text-align:center;padding:24px 0">⏰ Henüz alarm yok</div>`
      return
    }

    // Sort by time
    const sorted = [...alarms].sort((a, b) => a.time.localeCompare(b.time))

    list.innerHTML = sorted.map(alarm => `
      <div class="alarm-item" data-id="${alarm.id}">
        <div class="alarm-time-display">${alarm.time}</div>
        <div class="alarm-info">
          <div class="alarm-label">${escHtml(alarm.label)}</div>
          <div class="alarm-repeat">${REPEAT_LABELS[alarm.repeat] || alarm.repeat}</div>
        </div>
        <label class="toggle-switch" title="${alarm.enabled ? 'Aktif' : 'Pasif'}">
          <input type="checkbox" class="alarm-toggle" data-id="${alarm.id}" ${alarm.enabled ? 'checked' : ''} />
          <div class="toggle-track"></div>
        </label>
        <button class="alarm-delete-btn" data-id="${alarm.id}" title="Sil">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </div>
    `).join('')

    list.querySelectorAll('.alarm-toggle').forEach(el => {
      el.addEventListener('change', () => {
        updateAlarm(el.dataset.id, { enabled: el.checked })
        showToast(el.checked ? 'Alarm aktif edildi' : 'Alarm pasif edildi', 'info')
      })
    })

    list.querySelectorAll('.alarm-delete-btn').forEach(el => {
      el.addEventListener('click', () => {
        deleteAlarm(el.dataset.id)
        render()
        showToast('Alarm silindi', 'info')
      })
    })
  }

  // Save new alarm
  card.querySelector('#alarm-save-btn').addEventListener('click', () => {
    const time = timeInput.value
    if (!time) { showToast('Saat seçin', 'warning'); return }
    addAlarm({
      time,
      label: labelInput.value.trim() || 'Alarm',
      repeat: repeatInput.value,
    })
    closeModal()
    render()
    showToast(`⏰ Alarm kuruldu: ${time}`, 'success')
  })

  card.querySelector('#alarm-cancel-btn').addEventListener('click', closeModal)
  card.querySelector('#alarm-modal-close').addEventListener('click', closeModal)
  card.querySelector('#alarm-add-btn').addEventListener('click', openModal)
  card.querySelector('#alarm-add-fab').addEventListener('click', openModal)
  modal.addEventListener('click', e => { if (e.target === modal) closeModal() })

  // Start alarm checker
  startAlarmChecker(() => render())

  render()
  return card
}

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
