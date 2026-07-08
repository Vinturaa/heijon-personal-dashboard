/**
 * quick-links.js — Customizable quick links widget
 */

import { storage } from '../utils/storage.js'
import { showToast } from '../services/notification-service.js'

const STORAGE_KEY = 'quick_links'

const DEFAULT_LINKS = [
  { id: '1', name: 'Google',    url: 'https://google.com',   color: '#EA4335' },
  { id: '2', name: 'YouTube',   url: 'https://youtube.com',  color: '#FF0000' },
  { id: '3', name: 'GitHub',    url: 'https://github.com',   color: '#24292e' },
  { id: '4', name: 'ChatGPT',   url: 'https://chatgpt.com',  color: '#74aa9c' },
  { id: '5', name: 'Drive',     url: 'https://drive.google.com', color: '#4285F4' },
  { id: '6', name: 'Calendar',  url: 'https://calendar.google.com', color: '#4285F4' },
  { id: '7', name: 'Notion',    url: 'https://notion.so',    color: '#000000' },
  { id: '8', name: 'Twitter',   url: 'https://x.com',        color: '#1DA1F2' },
]

function getLinks() { return storage.get(STORAGE_KEY, DEFAULT_LINKS) }
function saveLinks(links) { storage.set(STORAGE_KEY, links) }

export function createQuickLinksWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card quick-links-widget'
  card.dataset.widgetId = 'quick-links'

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
        Hızlı Bağlantılar
      </div>
      <div class="widget-actions">
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body">
      <div class="links-grid" id="links-grid"></div>
    </div>

    <!-- Add Link Modal -->
    <div class="modal-overlay hidden" id="link-modal">
      <div class="modal-box" style="max-width:380px">
        <div class="modal-header">
          <h2 id="link-modal-title">Bağlantı Ekle</h2>
          <button class="modal-close" id="link-modal-close">✕</button>
        </div>
        <div class="form-group">
          <label class="form-label">Ad</label>
          <input type="text" class="form-input" id="link-name-input" placeholder="Google, GitHub..." />
        </div>
        <div class="form-group">
          <label class="form-label">URL</label>
          <input type="url" class="form-input" id="link-url-input" placeholder="https://..." />
        </div>
        <div class="form-footer">
          <button class="btn btn-ghost" id="link-delete-btn" style="margin-right:auto;display:none">🗑 Sil</button>
          <button class="btn btn-secondary" id="link-cancel-btn">İptal</button>
          <button class="btn btn-primary" id="link-save-btn">Kaydet</button>
        </div>
      </div>
    </div>
  `

  let editingId = null
  const modal = card.querySelector('#link-modal')
  const nameInput = card.querySelector('#link-name-input')
  const urlInput = card.querySelector('#link-url-input')
  const deleteBtn = card.querySelector('#link-delete-btn')

  function getFavicon(url) {
    try {
      const domain = new URL(url).hostname
      return `https://www.google.com/s2/favicons?sz=64&domain=${domain}`
    } catch { return null }
  }

  function getInitials(name, url) {
    if (name) return name.slice(0, 2).toUpperCase()
    try { return new URL(url).hostname.slice(0, 2).toUpperCase() }
    catch { return '??' }
  }

  function getHue(str) { return (str.charCodeAt(0) * 37 + str.charCodeAt(1) * 13) % 360 }

  function openModal(link = null) {
    editingId = link?.id || null
    nameInput.value = link?.name || ''
    urlInput.value = link?.url || ''
    card.querySelector('#link-modal-title').textContent = link ? 'Bağlantıyı Düzenle' : 'Bağlantı Ekle'
    deleteBtn.style.display = link ? 'inline-flex' : 'none'
    modal.classList.remove('hidden')
    nameInput.focus()
  }

  function closeModal() { modal.classList.add('hidden'); editingId = null }

  function render() {
    const links = getLinks()
    const grid = card.querySelector('#links-grid')

    grid.innerHTML = links.map(link => {
      const favicon = getFavicon(link.url)
      const hue = getHue(link.name || link.url)
      return `
        <a class="link-item" href="${escHtml(link.url)}" target="_blank" rel="noopener" data-id="${link.id}">
          ${favicon
            ? `<img class="link-favicon" src="${favicon}" alt="${escHtml(link.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" loading="lazy" /><div class="link-favicon-placeholder" style="display:none;background:hsl(${hue},60%,40%)">${getInitials(link.name, link.url)}</div>`
            : `<div class="link-favicon-placeholder" style="background:hsl(${hue},60%,40%)">${getInitials(link.name, link.url)}</div>`
          }
          <span class="link-name">${escHtml(link.name || link.url)}</span>
        </a>
      `
    }).join('') + `
      <button class="link-add-btn" id="link-add-fab">
        <span class="add-icon">+</span>
        <span class="add-label">Ekle</span>
      </button>
    `

    // Right-click to edit
    grid.querySelectorAll('.link-item').forEach(el => {
      el.addEventListener('contextmenu', e => {
        e.preventDefault()
        const link = getLinks().find(l => l.id === el.dataset.id)
        if (link) openModal(link)
      })
    })

    grid.querySelector('#link-add-fab').addEventListener('click', () => openModal())
  }

  card.querySelector('#link-save-btn').addEventListener('click', () => {
    const name = nameInput.value.trim()
    const url = urlInput.value.trim()
    if (!url) { showToast('URL gerekli', 'warning'); return }

    let finalUrl = url
    if (!finalUrl.startsWith('http')) finalUrl = 'https://' + finalUrl

    const links = getLinks()
    if (editingId) {
      const idx = links.findIndex(l => l.id === editingId)
      if (idx > -1) links[idx] = { ...links[idx], name: name || finalUrl, url: finalUrl }
    } else {
      links.push({ id: crypto.randomUUID(), name: name || finalUrl, url: finalUrl })
    }

    saveLinks(links)
    closeModal()
    render()
    showToast('Bağlantı kaydedildi', 'success')
  })

  deleteBtn.addEventListener('click', () => {
    if (!editingId) return
    saveLinks(getLinks().filter(l => l.id !== editingId))
    closeModal()
    render()
    showToast('Bağlantı silindi', 'info')
  })

  card.querySelector('#link-cancel-btn').addEventListener('click', closeModal)
  card.querySelector('#link-modal-close').addEventListener('click', closeModal)
  modal.addEventListener('click', e => { if (e.target === modal) closeModal() })

  render()
  return card
}

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
