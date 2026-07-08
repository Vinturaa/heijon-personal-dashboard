/**
 * todo.js — Todo list widget with priority levels
 */

import { storage } from '../utils/storage.js'
import { showToast } from '../services/notification-service.js'

const STORAGE_KEY = 'todos'

const PRIORITY = {
  high:   { label: '🔴 Yüksek', tag: 'high' },
  mid:    { label: '🟡 Orta',   tag: 'mid'  },
  low:    { label: '🟢 Düşük',  tag: 'low'  },
}

function getTodos() { return storage.get(STORAGE_KEY, []) }
function saveTodos(todos) { storage.set(STORAGE_KEY, todos) }

export function createTodoWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card todo-widget'
  card.dataset.widgetId = 'todo'

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        Yapılacaklar
      </div>
      <div class="widget-actions">
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body">
      <div class="todo-input-row">
        <input
          type="text"
          id="todo-input"
          class="todo-input"
          placeholder="Yeni görev ekle..."
          autocomplete="off"
        />
        <select class="priority-select" id="todo-priority" title="Öncelik">
          <option value="mid">🟡</option>
          <option value="high">🔴</option>
          <option value="low">🟢</option>
        </select>
        <button class="btn btn-primary btn-sm btn-icon" id="todo-add-btn" title="Ekle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
      </div>
      <div class="todo-list" id="todo-list"></div>
      <div class="todo-stats" id="todo-stats"></div>
    </div>
  `

  function addTodo() {
    const input = card.querySelector('#todo-input')
    const prioritySelect = card.querySelector('#todo-priority')
    const text = input.value.trim()
    if (!text) return

    const todos = getTodos()
    todos.unshift({
      id: crypto.randomUUID(),
      text,
      priority: prioritySelect.value,
      done: false,
      createdAt: new Date().toISOString(),
    })
    saveTodos(todos)
    input.value = ''
    render()
  }

  function render() {
    const todos = getTodos()
    const listEl = card.querySelector('#todo-list')
    const statsEl = card.querySelector('#todo-stats')

    const active = todos.filter(t => !t.done)
    const done = todos.filter(t => t.done)

    if (!todos.length) {
      listEl.innerHTML = `<div class="text-muted text-sm" style="text-align:center;padding:20px 0">✅ Liste boş — bir görev ekle!</div>`
      statsEl.innerHTML = ''
      return
    }

    // Sort: active by priority, done at bottom
    const priorityOrder = { high: 0, mid: 1, low: 2 }
    const sorted = [
      ...active.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]),
      ...done,
    ]

    listEl.innerHTML = sorted.map(t => `
      <div class="todo-item ${t.done ? 'done' : ''}" data-id="${t.id}">
        <div class="todo-check" data-id="${t.id}" title="${t.done ? 'Tamamlandı — tıkla geri al' : 'Tamamla'}">
          ${t.done ? `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
        </div>
        <span class="todo-text">${escHtml(t.text)}</span>
        ${!t.done ? `<span class="priority-tag ${t.priority}">${t.priority === 'high' ? 'Yüksek' : t.priority === 'mid' ? 'Orta' : 'Düşük'}</span>` : ''}
        <button class="todo-del-btn" data-id="${t.id}" title="Sil">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    `).join('')

    // Check toggles
    listEl.querySelectorAll('.todo-check').forEach(el => {
      el.addEventListener('click', () => {
        const todos = getTodos()
        const idx = todos.findIndex(t => t.id === el.dataset.id)
        if (idx > -1) {
          todos[idx].done = !todos[idx].done
          saveTodos(todos)
          if (todos[idx].done) showToast('✅ Görev tamamlandı!', 'success')
          render()
        }
      })
    })

    // Delete buttons
    listEl.querySelectorAll('.todo-del-btn').forEach(el => {
      el.addEventListener('click', () => {
        saveTodos(getTodos().filter(t => t.id !== el.dataset.id))
        render()
      })
    })

    statsEl.innerHTML = `
      <span>${active.length} kalan, ${done.length} tamamlandı</span>
      ${done.length > 0 ? `<button class="todo-clear-done" id="clear-done-btn">Tamamlananları temizle</button>` : ''}
    `

    statsEl.querySelector('#clear-done-btn')?.addEventListener('click', () => {
      saveTodos(getTodos().filter(t => !t.done))
      render()
      showToast('Tamamlananlar temizlendi', 'info')
    })
  }

  card.querySelector('#todo-add-btn').addEventListener('click', addTodo)
  card.querySelector('#todo-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addTodo()
  })

  render()
  return card
}

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
