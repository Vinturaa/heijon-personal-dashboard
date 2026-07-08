/**
 * main.js — Application entry point
 */

import { initSearchBar } from './components/search-bar.js'
import { initNotificationBell } from './components/notifications.js'
import { createClockWidget } from './components/clock.js'
import { createWeatherWidget } from './components/weather.js'
import { createNotesWidget } from './components/notes.js'
import { createAlarmWidget } from './components/alarm.js'
import { createCalendarWidget } from './components/calendar.js'
import { createQuickLinksWidget } from './components/quick-links.js'
import { createTodoWidget } from './components/todo.js'
import { createPomodoroWidget } from './components/pomodoro.js'
import { createCryptoWidget } from './components/crypto.js'
import { createMapWidget } from './components/map.js'
import { createSpotifyWidget } from './components/spotify.js'
import { createNasaWidget } from './components/nasa.js'
import { createHistoryWidget } from './components/history.js'
import { createPrayerWidget } from './components/prayer.js'
import { createChronometerWidget } from './components/chronometer.js'
import { initWidgetManager } from './components/widget-manager.js'
import { initSettingsModal } from './components/settings.js'

import { initDragDrop, enableDragDrop, disableDragDrop, loadOrder, resetOrder } from './utils/drag-drop.js'
import { initLanguage, t } from './utils/i18n.js'
import { storage } from './utils/storage.js'

document.addEventListener('DOMContentLoaded', () => {
  initLanguage()

  // Initialize Header components
  initSearchBar(document.getElementById('search-bar-container'))
  initNotificationBell(
    document.getElementById('notification-bell-container'),
    document.getElementById('notification-panel')
  )

  // Initialize Dashboard Grid
  const grid = document.getElementById('dashboard-grid')

  // Widget creator registry (used by widget-manager for re-adding)
  const widgetCreators = {
    clock:       createClockWidget,
    weather:     createWeatherWidget,
    pomodoro:    createPomodoroWidget,
    todo:        createTodoWidget,
    notes:       createNotesWidget,
    alarm:       createAlarmWidget,
    calendar:    createCalendarWidget,
    crypto:      createCryptoWidget,
    map:         createMapWidget,
    spotify:     createSpotifyWidget,
    nasa:        createNasaWidget,
    history:     createHistoryWidget,
    prayer:      createPrayerWidget,
    chronometer: createChronometerWidget,
    'quick-links': createQuickLinksWidget,
  }

  // Create all widgets
  const widgets = [
    createClockWidget(),
    createWeatherWidget(),
    createPomodoroWidget(),
    createTodoWidget(),
    createNotesWidget(),
    createAlarmWidget(),
    createCalendarWidget(),
    createCryptoWidget(),
    createMapWidget(),
    createSpotifyWidget(),
    createNasaWidget(),
    createHistoryWidget(),
    createPrayerWidget(),
    createChronometerWidget(),
    createQuickLinksWidget(),
  ]

  // Append widgets to grid
  widgets.forEach(w => grid.appendChild(w))

  // Initialize Widget Manager (add/remove widgets + delete buttons in edit mode)
  initWidgetManager(grid, widgetCreators)

  // Initialize Settings modal
  const settings = initSettingsModal()
  const userMenuBtn = document.getElementById('user-menu-btn')
  if (userMenuBtn) {
    userMenuBtn.addEventListener('click', () => settings.open())
    userMenuBtn.title = 'Ayarlar'
  }

  // Initialize drag & drop (SortableJS)
  initDragDrop(grid)

  // Load saved order if any
  loadOrder(grid)

  // Edit Mode Toggle
  const toggleBtn = document.getElementById('toggle-edit-btn')
  const exitBtn = document.getElementById('exit-edit-btn')
  const resetBtn = document.getElementById('reset-layout-btn')
  const editBar = document.getElementById('edit-mode-bar')
  let isEditMode = false

  function toggleEditMode() {
    isEditMode = !isEditMode
    document.body.classList.toggle('edit-mode', isEditMode)

    // Notify widget-manager about edit mode change
    document.body.dispatchEvent(new CustomEvent('editmode', { detail: { active: isEditMode } }))

    if (isEditMode) {
      enableDragDrop()
      editBar.classList.remove('hidden')
      toggleBtn.classList.add('active')
    } else {
      disableDragDrop()
      editBar.classList.add('hidden')
      toggleBtn.classList.remove('active')
    }
  }

  toggleBtn.addEventListener('click', toggleEditMode)
  exitBtn.addEventListener('click', () => { if (isEditMode) toggleEditMode() })
  resetBtn.addEventListener('click', () => {
    if (confirm(t('Widget düzenini sıfırlamak istediğinize emin misiniz?'))) {
      resetOrder(grid)
    }
  })

  // Theme Logic
  const themeSelect = document.getElementById('theme-select')
  const savedTheme = storage.get('theme', 'dark')

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme)
    storage.set('theme', theme)
    if (themeSelect) themeSelect.value = theme
  }

  applyTheme(savedTheme)

  if (themeSelect) {
    themeSelect.addEventListener('change', e => applyTheme(e.target.value))
  }
})
