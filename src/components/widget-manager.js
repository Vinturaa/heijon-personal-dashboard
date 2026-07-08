/**
 * widget-manager.js — Add / Remove widget modal
 * Handles the "Widget Ekle" panel and delete buttons on each card
 */

import { storage } from '../utils/storage.js'

const HIDDEN_KEY = 'hidden_widgets'

// Registry of all available widgets
// key must match card.dataset.widgetId
export const WIDGET_REGISTRY = [
  { id: 'clock',       label: 'Saat & Tarih',         icon: '🕐' },
  { id: 'weather',     label: 'Hava Durumu',           icon: '🌤️' },
  { id: 'pomodoro',    label: 'Pomodoro',              icon: '🍅' },
  { id: 'todo',        label: 'Yapılacaklar',          icon: '✅' },
  { id: 'notes',       label: 'Notlar',                icon: '📝' },
  { id: 'alarm',       label: 'Alarm',                 icon: '⏰' },
  { id: 'calendar',    label: 'Takvim',                icon: '📅' },
  { id: 'crypto',      label: 'Finans & Kripto',       icon: '💰' },
  { id: 'map',         label: 'Harita',                icon: '🗺️' },
  { id: 'spotify',     label: 'Spotify',               icon: '🎧' },
  { id: 'nasa',        label: 'NASA Görseli',          icon: '🚀' },
  { id: 'history',     label: 'Tarihte Bugün',         icon: '📜' },
  { id: 'prayer',      label: 'Namaz Vakitleri',       icon: '🕌' },
  { id: 'chronometer', label: 'Kronometre',            icon: '⏱️' },
  { id: 'quick-links', label: 'Hızlı Linkler',         icon: '🔗' },
]

export function initWidgetManager(grid, widgetCreators) {
  // Hidden set loaded from storage
  let hiddenSet = new Set(storage.get(HIDDEN_KEY, []))

  // Apply initial hidden state
  grid.querySelectorAll('[data-widget-id]').forEach(w => {
    if (hiddenSet.has(w.dataset.widgetId)) w.style.display = 'none'
  })

  // Add delete (remove) button to each widget card
  grid.querySelectorAll('[data-widget-id]').forEach(w => {
    addDeleteBtn(w, hiddenSet, grid)
  })

  // Create the floating "Add Widget" button
  const addBtn = document.createElement('button')
  addBtn.id = 'add-widget-btn'
  addBtn.className = 'fab fab-secondary'
  addBtn.title = 'Widget Ekle / Kaldır'
  addBtn.style.cssText = 'bottom: 90px; right: 24px;'
  addBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`
  document.body.appendChild(addBtn)

  // Create modal
  const modal = document.createElement('div')
  modal.id = 'widget-modal'
  modal.className = 'modal-overlay hidden'
  modal.innerHTML = `
    <div class="modal-box" style="max-width:420px;">
      <div class="modal-header">
        <h3 class="modal-title">Widget Ekle / Kaldır</h3>
        <button class="modal-close" id="widget-modal-close">&times;</button>
      </div>
      <div class="modal-body" style="padding:16px;">
        <p style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Panoda görmek istediğin widget'ları seç:</p>
        <div id="widget-list" class="widget-list-grid"></div>
      </div>
    </div>
  `
  document.body.appendChild(modal)

  function renderList() {
    const list = modal.querySelector('#widget-list')
    list.innerHTML = WIDGET_REGISTRY.map(w => {
      const visible = !hiddenSet.has(w.id)
      return `
        <label class="widget-toggle-item ${visible ? 'active' : ''}" data-wid="${w.id}">
          <span class="widget-toggle-icon">${w.icon}</span>
          <span class="widget-toggle-label">${w.label}</span>
          <span class="widget-toggle-check">${visible ? '✓' : '+'}</span>
        </label>
      `
    }).join('')

    list.querySelectorAll('.widget-toggle-item').forEach(el => {
      el.addEventListener('click', () => {
        const wid = el.dataset.wid
        const wasHidden = hiddenSet.has(wid)

        if (wasHidden) {
          // Show: remove from hidden set, show the card
          hiddenSet.delete(wid)
          const card = grid.querySelector(`[data-widget-id="${wid}"]`)
          if (card) {
            card.style.display = ''
          } else if (widgetCreators[wid]) {
            // Create fresh if it was never mounted
            const newCard = widgetCreators[wid]()
            grid.appendChild(newCard)
            addDeleteBtn(newCard, hiddenSet, grid)
          }
          el.classList.add('active')
          el.querySelector('.widget-toggle-check').textContent = '✓'
        } else {
          // Hide
          hiddenSet.add(wid)
          const card = grid.querySelector(`[data-widget-id="${wid}"]`)
          if (card) card.style.display = 'none'
          el.classList.remove('active')
          el.querySelector('.widget-toggle-check').textContent = '+'
        }

        storage.set(HIDDEN_KEY, [...hiddenSet])
      })
    })
  }

  addBtn.addEventListener('click', () => {
    renderList()
    modal.classList.remove('hidden')
  })

  modal.querySelector('#widget-modal-close').addEventListener('click', () => {
    modal.classList.add('hidden')
  })

  modal.addEventListener('click', e => {
    if (e.target === modal) modal.classList.add('hidden')
  })
}

function addDeleteBtn(card, hiddenSet, grid) {
  const actions = card.querySelector('.widget-actions')
  if (!actions || actions.querySelector('.delete-widget-btn')) return

  const btn = document.createElement('button')
  btn.className = 'widget-action-btn delete-widget-btn'
  btn.title = 'Kaldır'
  btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
  btn.style.cssText = 'display:none; color:var(--color-danger);'
  actions.insertBefore(btn, actions.firstChild)

  btn.addEventListener('click', e => {
    e.stopPropagation()
    const wid = card.dataset.widgetId
    hiddenSet.add(wid)
    storage.set(HIDDEN_KEY, [...hiddenSet])
    card.style.display = 'none'
  })

  // Show delete button only in edit mode
  document.body.addEventListener('editmode', e => {
    btn.style.display = e.detail.active ? 'flex' : 'none'
  })
}
