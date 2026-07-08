/**
 * notes.js — Notes widget with CRUD and color labels
 */

import { storage } from '../utils/storage.js'
import { formatDate } from '../utils/date-utils.js'
import { showToast } from '../services/notification-service.js'

const STORAGE_KEY = 'notes'
const NOTE_COLORS = ['#7c6bff', '#5ebfff', '#ff6b9d', '#ffd166', '#06d6a0', '#ff8c42']

function getNotes() { return storage.get(STORAGE_KEY, []) }
function saveNotes(notes) { storage.set(STORAGE_KEY, notes) }

export function createNotesWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card notes-widget'
  card.dataset.widgetId = 'notes'

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
        Notlar
      </div>
      <div class="widget-actions">
        <button class="widget-action-btn" id="notes-add-btn" title="Yeni not">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body">
      <div class="notes-list" id="notes-list"></div>
      <button class="add-btn" id="notes-add-fab">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Yeni Not
      </button>
    </div>

    <!-- Note Modal -->
    <div class="modal-overlay hidden" id="note-modal">
      <div class="modal-box">
        <div class="modal-header">
          <h2 id="note-modal-title">Yeni Not</h2>
          <button class="modal-close" id="note-modal-close">✕</button>
        </div>
        <div class="form-group">
          <label class="form-label">Başlık</label>
          <input type="text" class="form-input" id="note-title-input" placeholder="Not başlığı..." />
        </div>
        <div class="form-group">
          <label class="form-label">İçerik</label>
          <textarea class="form-textarea" id="note-content-input" placeholder="Not içeriği..." style="min-height:140px"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Renk</label>
          <div class="color-options" id="note-color-opts">
            ${NOTE_COLORS.map((c, i) => `<div class="color-opt${i === 0 ? ' selected' : ''}" data-color="${c}" style="background:${c}"></div>`).join('')}
          </div>
        </div>
        <div class="form-footer">
          <button class="btn btn-ghost" id="note-delete-btn" style="margin-right:auto;display:none">🗑 Sil</button>
          <button class="btn btn-secondary" id="note-cancel-btn">İptal</button>
          <button class="btn btn-primary" id="note-save-btn">Kaydet</button>
        </div>
      </div>
    </div>
  `

  let editingId = null
  let selectedColor = NOTE_COLORS[0]

  const modal = card.querySelector('#note-modal')
  const titleInput = card.querySelector('#note-title-input')
  const contentInput = card.querySelector('#note-content-input')
  const deleteBtn = card.querySelector('#note-delete-btn')

  function openModal(note = null) {
    editingId = note?.id || null
    titleInput.value = note?.title || ''
    contentInput.value = note?.content || ''
    selectedColor = note?.color || NOTE_COLORS[0]
    card.querySelector('#note-modal-title').textContent = note ? 'Notu Düzenle' : 'Yeni Not'
    deleteBtn.style.display = note ? 'inline-flex' : 'none'

    card.querySelectorAll('.color-opt').forEach(el => {
      el.classList.toggle('selected', el.dataset.color === selectedColor)
    })

    modal.classList.remove('hidden')
    titleInput.focus()
  }

  function closeModal() {
    modal.classList.add('hidden')
    editingId = null
  }

  function render() {
    const notes = getNotes()
    const list = card.querySelector('#notes-list')

    if (!notes.length) {
      list.innerHTML = `<div class="text-muted text-sm" style="text-align:center;padding:24px 0">Henüz not yok</div>`
      return
    }

    list.innerHTML = notes.map(n => `
      <div class="note-item" data-id="${n.id}" style="--note-color:${n.color || NOTE_COLORS[0]}">
        <div class="note-title">${escHtml(n.title || 'Başlıksız')}</div>
        <div class="note-preview">${escHtml(n.content || '')}</div>
        <div class="note-date">${n.updatedAt ? formatDate(new Date(n.updatedAt)) : ''}</div>
      </div>
    `).join('')

    list.querySelectorAll('.note-item').forEach(el => {
      el.addEventListener('click', () => {
        const note = getNotes().find(n => n.id === el.dataset.id)
        if (note) openModal(note)
      })
    })
  }

  // Color selection
  card.querySelector('#note-color-opts').addEventListener('click', e => {
    const opt = e.target.closest('.color-opt')
    if (!opt) return
    selectedColor = opt.dataset.color
    card.querySelectorAll('.color-opt').forEach(el => el.classList.remove('selected'))
    opt.classList.add('selected')
  })

  // Save
  card.querySelector('#note-save-btn').addEventListener('click', () => {
    const title = titleInput.value.trim()
    const content = contentInput.value.trim()
    if (!title && !content) return

    const notes = getNotes()
    const now = new Date().toISOString()

    if (editingId) {
      const idx = notes.findIndex(n => n.id === editingId)
      if (idx > -1) notes[idx] = { ...notes[idx], title, content, color: selectedColor, updatedAt: now }
    } else {
      notes.unshift({ id: crypto.randomUUID(), title, content, color: selectedColor, createdAt: now, updatedAt: now })
    }

    saveNotes(notes)
    closeModal()
    render()
    showToast('Not kaydedildi', 'success')
  })

  // Delete
  deleteBtn.addEventListener('click', () => {
    if (!editingId) return
    const notes = getNotes().filter(n => n.id !== editingId)
    saveNotes(notes)
    closeModal()
    render()
    showToast('Not silindi', 'info')
  })

  card.querySelector('#note-cancel-btn').addEventListener('click', closeModal)
  card.querySelector('#note-modal-close').addEventListener('click', closeModal)
  card.querySelector('#notes-add-btn').addEventListener('click', () => openModal())
  card.querySelector('#notes-add-fab').addEventListener('click', () => openModal())

  modal.addEventListener('click', e => { if (e.target === modal) closeModal() })

  render()
  return card
}

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
