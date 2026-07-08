/**
 * drag-drop.js — SortableJS integration for widget reordering
 */

import Sortable from 'sortablejs'
import { storage } from './storage.js'

const STORAGE_KEY = 'widget_order'

let sortableInstance = null

export function initDragDrop(gridEl) {
  sortableInstance = Sortable.create(gridEl, {
    animation: 200,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    ghostClass: 'sortable-ghost',
    dragClass: 'sortable-drag',
    handle: '.drag-handle',
    disabled: true, // start disabled, enabled in edit mode
    onEnd(evt) {
      saveOrder(gridEl)
    },
  })

  return sortableInstance
}

export function enableDragDrop() {
  if (sortableInstance) sortableInstance.option('disabled', false)
}

export function disableDragDrop() {
  if (sortableInstance) sortableInstance.option('disabled', true)
}

export function saveOrder(gridEl) {
  const order = [...gridEl.children].map(el => el.dataset.widgetId)
  storage.set(STORAGE_KEY, order)
}

export function loadOrder(gridEl) {
  const order = storage.get(STORAGE_KEY)
  if (!order || !order.length) return

  const widgets = {}
  ;[...gridEl.children].forEach(el => {
    if (el.dataset.widgetId) widgets[el.dataset.widgetId] = el
  })

  order.forEach(id => {
    if (widgets[id]) gridEl.appendChild(widgets[id])
  })
}

export function resetOrder(gridEl) {
  storage.remove('widget_order')
  // reload page to restore default order
  window.location.reload()
}
