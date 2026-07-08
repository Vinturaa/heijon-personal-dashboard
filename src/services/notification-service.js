/**
 * notification-service.js — Central notification hub
 * Manages in-app notifications and Web Notifications API
 */

const listeners = []
let notifications = []
let badgeUpdateCb = null

export function initNotifications(onBadgeUpdate) {
  badgeUpdateCb = onBadgeUpdate
  requestPermission()
}

async function requestPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    await Notification.requestPermission()
  }
}

export function addNotification({ id, type, title, subtitle, time, link }) {
  const notif = {
    id: id || crypto.randomUUID(),
    type,   // 'mail' | 'whatsapp' | 'alarm' | 'event'
    title,
    subtitle: subtitle || '',
    time: time || new Date().toISOString(),
    link: link || null,
    read: false,
  }
  notifications.unshift(notif)
  if (notifications.length > 50) notifications.pop()

  badgeUpdateCb?.(getUnreadCount())
  listeners.forEach(fn => fn([...notifications]))

  // Web Notification (only if app not focused)
  if (document.hidden && Notification.permission === 'granted') {
    new Notification(`Heijon — ${title}`, {
      body: subtitle,
      icon: '/favicon.svg',
      tag: notif.id,
    })
  }

  return notif.id
}

export function markRead(id) {
  const n = notifications.find(n => n.id === id)
  if (n) n.read = true
  badgeUpdateCb?.(getUnreadCount())
  listeners.forEach(fn => fn([...notifications]))
}

export function markAllRead() {
  notifications.forEach(n => n.read = true)
  badgeUpdateCb?.(0)
  listeners.forEach(fn => fn([...notifications]))
}

export function clearAll() {
  notifications = []
  badgeUpdateCb?.(0)
  listeners.forEach(fn => fn([]))
}

export function getNotifications() { return [...notifications] }
export function getUnreadCount() { return notifications.filter(n => !n.read).length }

export function subscribe(fn) {
  listeners.push(fn)
  return () => {
    const idx = listeners.indexOf(fn)
    if (idx > -1) listeners.splice(idx, 1)
  }
}

// Show a toast notification in the UI
export function showToast(message, type = 'info', durationMs = 4000) {
  const container = document.getElementById('toast-container')
  if (!container) return

  const icons = { success: '✓', warning: '⚠', error: '✕', info: 'ℹ' }
  const toast = document.createElement('div')
  toast.className = `toast ${type}`
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-msg">${message}</span>
  `

  container.appendChild(toast)

  setTimeout(() => {
    toast.classList.add('out')
    toast.addEventListener('animationend', () => toast.remove())
  }, durationMs)
}
