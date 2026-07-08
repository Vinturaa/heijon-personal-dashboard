/**
 * alarm-service.js — Alarm scheduling and management
 */

import { storage } from '../utils/storage.js'
import { pad } from '../utils/date-utils.js'
import { addNotification, showToast } from './notification-service.js'

const STORAGE_KEY = 'alarms'
let checkInterval = null
let alarmSound = null

function createAlarmSound() {
  // Generate beep using Web Audio API
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  return {
    play() {
      for (let i = 0; i < 3; i++) {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = 'sine'
        osc.frequency.setValueAtTime(880, ctx.currentTime + i * 0.4)
        gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.4)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.4 + 0.3)
        osc.start(ctx.currentTime + i * 0.4)
        osc.stop(ctx.currentTime + i * 0.4 + 0.3)
      }
    }
  }
}

export function getAlarms() {
  return storage.get(STORAGE_KEY, [])
}

export function saveAlarms(alarms) {
  storage.set(STORAGE_KEY, alarms)
}

export function addAlarm({ time, label = 'Alarm', repeat = 'none', enabled = true }) {
  const alarms = getAlarms()
  const alarm = {
    id: crypto.randomUUID(),
    time,   // "HH:MM"
    label,
    repeat, // 'none' | 'daily' | 'weekdays'
    enabled,
    createdAt: new Date().toISOString(),
  }
  alarms.push(alarm)
  saveAlarms(alarms)
  return alarm
}

export function updateAlarm(id, updates) {
  const alarms = getAlarms().map(a => a.id === id ? { ...a, ...updates } : a)
  saveAlarms(alarms)
}

export function deleteAlarm(id) {
  const alarms = getAlarms().filter(a => a.id !== id)
  saveAlarms(alarms)
}

export function startAlarmChecker(onAlarm) {
  if (checkInterval) clearInterval(checkInterval)

  checkInterval = setInterval(() => {
    const now = new Date()
    const currentTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`
    const dayOfWeek = now.getDay() // 0=Sun, 1=Mon..5=Fri, 6=Sat

    getAlarms().forEach(alarm => {
      if (!alarm.enabled) return
      if (alarm.time !== currentTime) return
      if (now.getSeconds() > 5) return // only first 5 seconds of the minute

      // Check repeat
      let shouldFire = false
      if (alarm.repeat === 'none') {
        shouldFire = true
        // Disable after firing
        updateAlarm(alarm.id, { enabled: false })
      } else if (alarm.repeat === 'daily') {
        shouldFire = true
      } else if (alarm.repeat === 'weekdays') {
        shouldFire = dayOfWeek >= 1 && dayOfWeek <= 5
      }

      if (shouldFire) {
        fireAlarm(alarm)
        onAlarm?.(alarm)
      }
    })
  }, 5000) // check every 5 seconds

  return () => clearInterval(checkInterval)
}

function fireAlarm(alarm) {
  try {
    if (!alarmSound) alarmSound = createAlarmSound()
    alarmSound.play()
  } catch (e) { /* audio context might not be ready */ }

  addNotification({
    type: 'alarm',
    title: `⏰ ${alarm.label}`,
    subtitle: `Saat ${alarm.time} — Alarm çalıyor!`,
  })

  showToast(`⏰ ${alarm.label} — ${alarm.time}`, 'warning', 8000)
}
