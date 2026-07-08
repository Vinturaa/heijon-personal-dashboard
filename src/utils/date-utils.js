/**
 * date-utils.js — Date and time helpers (Turkish locale)
 */

const TR_DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
const TR_DAYS_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']
const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
]
const TR_MONTHS_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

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
  return `${date.getDate()} ${TR_MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

export function formatDateShort(date = new Date()) {
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`
}

export function getDayName(date = new Date(), short = false) {
  return short ? TR_DAYS_SHORT[date.getDay()] : TR_DAYS[date.getDay()]
}

export function getMonthName(monthIndex, short = false) {
  return short ? TR_MONTHS_SHORT[monthIndex] : TR_MONTHS[monthIndex]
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
  if (mins < 1)  return 'şimdi'
  if (mins < 60) return `${mins}dk önce`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}sa önce`
  return `${Math.floor(hrs / 24)}g önce`
}

export const TR_DAYS_NAMES = TR_DAYS
export const TR_MONTHS_NAMES = TR_MONTHS
