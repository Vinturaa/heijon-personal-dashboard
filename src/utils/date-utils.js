/**
 * date-utils.js — Date and time helpers
 */

import { getLanguage } from './i18n.js'

const TR_DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
const TR_DAYS_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const EN_DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
]
const TR_MONTHS_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]
const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function pad(n) { return String(n).padStart(2, '0') }

export function formatTime(date = new Date()) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatTimeWithSeconds(date = new Date()) {
  return {
    h: pad(date.getHours()),
    m: pad(date.getMinutes()),
    s: pad(date.getSeconds()),
  }
}

export function formatDate(date = new Date()) {
  const months = getLanguage() === 'en' ? EN_MONTHS : TR_MONTHS
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
}

export function formatDateShort(date = new Date()) {
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`
}

export function getDayName(date = new Date(), short = false) {
  const days = getLanguage() === 'en'
    ? (short ? EN_DAYS_SHORT : EN_DAYS)
    : (short ? TR_DAYS_SHORT : TR_DAYS)
  return days[date.getDay()]
}

export function getMonthName(monthIndex, short = false) {
  const months = getLanguage() === 'en'
    ? (short ? EN_MONTHS_SHORT : EN_MONTHS)
    : (short ? TR_MONTHS_SHORT : TR_MONTHS)
  return months[monthIndex]
}

export function daysUntil(dateStr) {
  const target = new Date(dateStr)
  const now = new Date()
  target.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.round((target - now) / (1000 * 60 * 60 * 24))
}

export function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth() === b.getMonth() &&
         a.getDate() === b.getDate()
}

export function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

export function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay()
}

export function formatRelativeTime(dateStr) {
  const diff = daysUntil(dateStr)
  if (getLanguage() === 'en') {
    if (diff === 0) return 'Today'
    if (diff === 1) return 'Tomorrow'
    if (diff === -1) return 'Yesterday'
    if (diff < 0) return `${Math.abs(diff)} days ago`
    if (diff < 7) return `${diff} days later`
    if (diff < 30) return `${Math.ceil(diff / 7)} weeks later`
    return `${Math.ceil(diff / 30)} months later`
  }
  if (diff === 0) return 'Bugün'
  if (diff === 1) return 'Yarın'
  if (diff === -1) return 'Dün'
  if (diff < 0) return `${Math.abs(diff)} gün önce`
  if (diff < 7) return `${diff} gün sonra`
  if (diff < 30) return `${Math.ceil(diff / 7)} hafta sonra`
  return `${Math.ceil(diff / 30)} ay sonra`
}

export function timeAgo(isoString) {
  const diff = Date.now() - new Date(isoString).getTime()
  const mins = Math.floor(diff / 60000)
  if (getLanguage() === 'en') {
    if (mins < 1)  return 'now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24)  return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
  }
  if (mins < 1)  return 'şimdi'
  if (mins < 60) return `${mins}dk önce`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}sa önce`
  return `${Math.floor(hrs / 24)}g önce`
}

export const TR_DAYS_NAMES = TR_DAYS
export const TR_MONTHS_NAMES = TR_MONTHS
