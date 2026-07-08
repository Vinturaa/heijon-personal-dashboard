/**
 * notifications.js — Notification bell + panel component
 */

import {
  initNotifications,
  subscribe,
  getNotifications,
  getUnreadCount,
  markRead,
  markAllRead,
  clearAll,
} from '../services/notification-service.js'
import { timeAgo } from '../utils/date-utils.js'

export function initNotificationBell(container, panelEl) {
  container.innerHTML = `
    <button class="notif-bell-btn" id="notif-bell" title="Bildirimler" aria-haspopup="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
      </svg>
      <span class="notif-badge hidden" id="notif-badge">0</span>
    </button>
  `

  const bellBtn = container.querySelector('#notif-bell')
  const badge = container.querySelector('#notif-badge')
  let panelOpen = false

  // Init notification service
  initNotifications((count) => {
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : count
      badge.classList.remove('hidden')
    } else {
      badge.classList.add('hidden')
    }
  })

  // Build notification panel
  panelEl.innerHTML = `
    <div class="notif-panel-header">
      <h3>Bildirimler</h3>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="notif-clear-btn" id="notif-mark-all">Tümünü okundu işaretle</button>
        <button class="notif-clear-btn" id="notif-clear-all">Temizle</button>
      </div>
    </div>
    <div class="notif-list" id="notif-list"></div>
  `

  const listEl = panelEl.querySelector('#notif-list')
  panelEl.querySelector('#notif-mark-all').addEventListener('click', () => {
    markAllRead()
    renderList()
  })
  panelEl.querySelector('#notif-clear-all').addEventListener('click', () => {
    clearAll()
    renderList()
  })

  function renderList() {
    const notifs = getNotifications()
    if (!notifs.length) {
      listEl.innerHTML = `<div class="notif-empty">🔔 Henüz bildirim yok</div>`
      return
    }

    const typeIcons = { mail: '✉️', whatsapp: '💬', alarm: '⏰', event: '📅' }

    listEl.innerHTML = notifs.map(n => `
      <div class="notif-item ${n.read ? 'read' : ''}" data-id="${n.id}" ${n.link ? `data-link="${n.link}"` : ''}>
        <div class="notif-item-icon ${n.type}">${typeIcons[n.type] || '🔔'}</div>
        <div class="notif-item-body">
          <div class="notif-title">${escHtml(n.title)}</div>
          <div class="notif-sub">${escHtml(n.subtitle)}</div>
        </div>
        <span class="notif-item-time">${timeAgo(n.time)}</span>
      </div>
    `).join('')

    listEl.querySelectorAll('.notif-item').forEach(el => {
      el.addEventListener('click', () => {
        markRead(el.dataset.id)
        if (el.dataset.link) window.open(el.dataset.link, '_blank', 'noopener')
        renderList()
      })
    })
  }

  // Subscribe to changes
  subscribe(() => renderList())

  // Toggle panel
  function togglePanel() {
    panelOpen = !panelOpen
    panelEl.classList.toggle('hidden', !panelOpen)
    if (panelOpen) renderList()
  }

  bellBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    togglePanel()
  })

  document.addEventListener('click', (e) => {
    if (panelOpen && !panelEl.contains(e.target) && !bellBtn.contains(e.target)) {
      panelOpen = false
      panelEl.classList.add('hidden')
    }
  })

  renderList()
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
