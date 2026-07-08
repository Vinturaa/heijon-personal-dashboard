import { storage } from './storage.js'

const LANGUAGE_KEY = 'language'
const DEFAULT_LANGUAGE = 'tr'

const TRANSLATIONS = {
  'Tema Seç': 'Select theme',
  'Koyu': 'Dark',
  'Açık': 'Light',
  'Ayarlar': 'Settings',
  'Düzenleme Modu — Widget\'ları sürükleyerek yeniden sıralayın': 'Edit Mode - drag widgets to reorder',
  'Sıfırla': 'Reset',
  'Bitti': 'Done',
  'Düzenleme Modunu Aç/Kapat': 'Toggle edit mode',
  'Arama motoru seç': 'Select search engine',
  'Ara veya hesapla... (2+2, 15% 200)': 'Search or calculate... (2+2, 15% 200)',
  'Ara': 'Search',
  'Kopyala': 'Copy',
  'Taşı': 'Move',
  'Yenile': 'Refresh',
  'Kaldır': 'Remove',
  'Kaydet': 'Save',
  'İptal': 'Cancel',
  'Sil': 'Delete',
  'Ekle': 'Add',
  'Veri Yönetimi': 'Data Management',
  'Tüm notlar, alarmlar, widget tercihleri ve kayıtlı veriler silinir. Bu işlem geri alınamaz.': 'All notes, alarms, widget preferences, and saved data will be deleted. This cannot be undone.',
  'Tüm Verileri Sil': 'Delete All Data',
  'Tüm Heijon verileri silinecek!': 'All Heijon data will be deleted!',
  'Notlar, alarmlar, widget düzeni ve tüm ayarlar sıfırlanacak.': 'Notes, alarms, widget layout, and all settings will be reset.',
  'Devam etmek istiyor musunuz?': 'Do you want to continue?',
  'Tüm veriler silindi. Sayfa yenileniyor...': 'All data has been deleted. Reloading the page...',
  'Silme sırasında hata oluştu: ': 'An error occurred while deleting: ',
  'Widget düzenini sıfırlamak istediğinize emin misiniz?': 'Are you sure you want to reset the widget layout?',
  'Hakkında': 'About',
  'Heijon': 'Heijon',
  'Kişisel Yönetim Panosu': 'Personal Management Dashboard',
  'Tüm veriler yerel olarak tarayıcınızda saklanır.': 'All data is stored locally in your browser.',
  'Hiçbir veri sunuculara gönderilmez.': 'No data is sent to servers.',
  'Dil': 'Language',
  'Uygulama dili': 'Application language',
  'Saat & Tarih': 'Clock & Date',
  'Hava Durumu': 'Weather',
  'Pomodoro': 'Pomodoro',
  'Yapılacaklar': 'To-Do',
  'Notlar': 'Notes',
  'Alarm': 'Alarm',
  'Takvim': 'Calendar',
  'Finans & Kripto': 'Finance & Crypto',
  'Harita': 'Map',
  'Spotify': 'Spotify',
  'NASA Görseli': 'NASA Image',
  'NASA Günün Görseli': 'NASA Image of the Day',
  'Tarihte Bugün': 'On This Day',
  'Namaz Vakitleri': 'Prayer Times',
  'Kronometre': 'Stopwatch',
  'Hızlı Linkler': 'Quick Links',
  'Hızlı Bağlantılar': 'Quick Links',
  'Widget Ekle / Kaldır': 'Add / Remove Widgets',
  'Panoda görmek istediğin widget\'ları seç:': 'Select the widgets you want to see on the dashboard:',
  'Yeni Not': 'New Note',
  'Yeni not': 'New note',
  'Notu Düzenle': 'Edit Note',
  'Başlık': 'Title',
  'Not başlığı...': 'Note title...',
  'İçerik': 'Content',
  'Not içeriği...': 'Note content...',
  'Renk': 'Color',
  'Henüz not yok': 'No notes yet',
  'Başlıksız': 'Untitled',
  'Not kaydedildi': 'Note saved',
  'Not silindi': 'Note deleted',
  'Yeni görev ekle...': 'Add a new task...',
  'Öncelik': 'Priority',
  'Liste boş — bir görev ekle!': 'The list is empty - add a task!',
  'Yüksek': 'High',
  'Orta': 'Medium',
  'Düşük': 'Low',
  'Tamamlandı — tıkla geri al': 'Completed - click to undo',
  'Tamamla': 'Complete',
  'Tamamlananları temizle': 'Clear completed',
  'Görev tamamlandı!': 'Task completed!',
  'Tamamlananlar temizlendi': 'Completed tasks cleared',
  'Çalışma': 'Focus',
  'Kısa Mola': 'Short Break',
  'Uzun Mola': 'Long Break',
  'ÇALIŞMA': 'FOCUS',
  'Başlat': 'Start',
  'Duraklat': 'Pause',
  'Devam Et': 'Resume',
  'Atla': 'Skip',
  'Pomodoro tamamlandı!': 'Pomodoro completed!',
  'zamanı.': 'time.',
  'Mola bitti! Çalışmaya devam.': 'Break is over! Back to focus.',
  'Toplam odak': 'Total focus',
  'Alarm ekle': 'Add alarm',
  'Alarm Ekle': 'Add Alarm',
  'Saat': 'Time',
  'Etiket': 'Label',
  'Sabah alarmı...': 'Morning alarm...',
  'Tekrar': 'Repeat',
  'Bir kez': 'Once',
  'Her gün': 'Every day',
  'Hafta içi': 'Weekdays',
  'Hafta içi (Pzt-Cum)': 'Weekdays (Mon-Fri)',
  'Henüz alarm yok': 'No alarms yet',
  'Aktif': 'Active',
  'Pasif': 'Inactive',
  'Saat seçin': 'Select a time',
  'Alarm aktif edildi': 'Alarm enabled',
  'Alarm pasif edildi': 'Alarm disabled',
  'Alarm silindi': 'Alarm deleted',
  'Takvim & Önemli Günler': 'Calendar & Important Dates',
  'Önemli gün ekle': 'Add important date',
  'Yaklaşan Günler': 'Upcoming Dates',
  'Önemli Gün Ekle': 'Add Important Date',
  'Günü Düzenle': 'Edit Date',
  'Tarih': 'Date',
  'Tekrarlayan (Her yıl)': 'Recurring (Every year)',
  'Her yıl tekrarla': 'Repeat every year',
  'Doğum günü, Toplantı...': 'Birthday, Meeting...',
  'Henüz önemli gün yok': 'No important dates yet',
  'Bugün!': 'Today!',
  'İsim ve tarih gerekli': 'Name and date are required',
  'Önemli gün kaydedildi': 'Important date saved',
  'Önemli gün silindi': 'Important date deleted',
  'Bağlantı Ekle': 'Add Link',
  'Bağlantıyı Düzenle': 'Edit Link',
  'Ad': 'Name',
  'URL gerekli': 'URL is required',
  'Bağlantı kaydedildi': 'Link saved',
  'Bağlantı silindi': 'Link deleted',
  'Çalma listesini değiştir': 'Change playlist',
  'Spotify Linki': 'Spotify Link',
  'Spotify Embed / URL': 'Spotify Embed / URL',
  'Şehir değiştir': 'Change city',
  'Şehir Değiştir': 'Change City',
  'Şehir Adı': 'City Name',
  'İstanbul, Ankara, İzmir...': 'Istanbul, Ankara, Izmir...',
  'Demo veri — API anahtarı ekleyin': 'Demo data - add an API key',
  'Hissedilen': 'Feels like',
  'Nem': 'Humidity',
  'Rüzgar': 'Wind',
  'Görüş': 'Visibility',
  'Bug': 'Today',
  'Yar': 'Tomorrow',
  'Öbg': 'Next day',
  'Gram Altın': 'Gold Gram',
  '24 Ayar · TRY/gr': '24K - TRY/g',
  'Son güncelleme': 'Last update',
  'Veri alınamadı': 'Could not fetch data',
  'NASA verisi alınamadı': 'Could not fetch NASA data',
  '.env dosyasında VITE_NASA_API_KEY değişkenini kontrol edin.': 'Check the VITE_NASA_API_KEY variable in the .env file.',
  'Tekrar Dene': 'Try Again',
  'Yıl': 'Year',
  'Tarihte bugün verisi alınamadı.': 'Could not fetch on-this-day data.',
  'Sıradaki': 'Next',
  'Namaz vakitleri alınamadı.': 'Could not fetch prayer times.',
  'İmsak / Sabah': 'Fajr',
  'Güneş': 'Sunrise',
  'Öğle': 'Dhuhr',
  'İkindi': 'Asr',
  'Akşam': 'Maghrib',
  'Yatsı': 'Isha',
  'Tur': 'Lap',
  'Durdur': 'Stop',
  'Bildirimler': 'Notifications',
  'Tümünü okundu işaretle': 'Mark all as read',
  'Temizle': 'Clear',
  'Henüz bildirim yok': 'No notifications yet',
  'şimdi': 'now',
  'Bugün': 'Today',
  'Yarın': 'Tomorrow',
  'Dün': 'Yesterday',
  'Pazar': 'Sunday',
  'Pazartesi': 'Monday',
  'Salı': 'Tuesday',
  'Çarşamba': 'Wednesday',
  'Perşembe': 'Thursday',
  'Cuma': 'Friday',
  'Cumartesi': 'Saturday',
  'Paz': 'Sun',
  'Pzt': 'Mon',
  'Sal': 'Tue',
  'Çar': 'Wed',
  'Per': 'Thu',
  'Cum': 'Fri',
  'Cmt': 'Sat',
  'Ocak': 'January',
  'Şubat': 'February',
  'Mart': 'March',
  'Nisan': 'April',
  'Mayıs': 'May',
  'Haziran': 'June',
  'Temmuz': 'July',
  'Ağustos': 'August',
  'Eylül': 'September',
  'Ekim': 'October',
  'Kasım': 'November',
  'Aralık': 'December',
  'Oca': 'Jan',
  'Şub': 'Feb',
  'Mar': 'Mar',
  'Nis': 'Apr',
  'Haz': 'Jun',
  'Ağu': 'Aug',
  'Eyl': 'Sep',
  'Eki': 'Oct',
  'Ara': 'Dec',
}

const REVERSE_TRANSLATIONS = Object.fromEntries(
  Object.entries(TRANSLATIONS).map(([tr, en]) => [en, tr])
)

let observer = null
let translating = false

export function getLanguage() {
  return storage.get(LANGUAGE_KEY, DEFAULT_LANGUAGE)
}

export function setLanguage(language) {
  const nextLanguage = language === 'en' ? 'en' : 'tr'
  storage.set(LANGUAGE_KEY, nextLanguage)
  document.documentElement.lang = nextLanguage
  applyTranslations(document)
  document.dispatchEvent(new CustomEvent('languagechange', { detail: { language: nextLanguage } }))
}

export function t(text) {
  return getLanguage() === 'en' ? translateText(text, TRANSLATIONS) : translateText(text, REVERSE_TRANSLATIONS)
}

export function initLanguage() {
  document.documentElement.lang = getLanguage()
  applyTranslations(document)

  if (observer) observer.disconnect()
  observer = new MutationObserver(() => {
    if (!translating) applyTranslations(document)
  })
  observer.observe(document.body, { childList: true, subtree: true })
}

export function applyTranslations(root = document) {
  translating = true
  const map = getLanguage() === 'en' ? TRANSLATIONS : REVERSE_TRANSLATIONS

  translateNode(root, map)
  root.querySelectorAll?.('[title], [placeholder], [aria-label]').forEach(el => {
    for (const attr of ['title', 'placeholder', 'aria-label']) {
      const value = el.getAttribute(attr)
      if (value) el.setAttribute(attr, translateText(value, map))
    }
  })

  translating = false
}

function translateNode(root, map) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  nodes.forEach(node => {
    node.nodeValue = translateText(node.nodeValue, map)
  })
}

function translateText(value, map) {
  let output = value
  const trimmed = value.trim()
  if (!trimmed) return value

  if (map[trimmed]) {
    return value.replace(trimmed, map[trimmed])
  }

  for (const [from, to] of Object.entries(map)) {
    output = output.replaceAll(from, to)
  }

  output = output.replace(/(\d+) kalan, (\d+) tamamlandı/g, (_, active, done) => `${active} remaining, ${done} completed`)
  output = output.replace(/(\d+) remaining, (\d+) completed/g, (_, active, done) => `${active} kalan, ${done} tamamlandı`)
  output = output.replace(/(\d+) gün sonra/g, (_, days) => `${days} days later`)
  output = output.replace(/(\d+) days later/g, (_, days) => `${days} gün sonra`)
  output = output.replace(/(\d+) gün önce/g, (_, days) => `${days} days ago`)
  output = output.replace(/(\d+) days ago/g, (_, days) => `${days} gün önce`)
  output = output.replace(/(\d+) hafta sonra/g, (_, weeks) => `${weeks} weeks later`)
  output = output.replace(/(\d+) weeks later/g, (_, weeks) => `${weeks} hafta sonra`)
  output = output.replace(/(\d+) ay sonra/g, (_, months) => `${months} months later`)
  output = output.replace(/(\d+) months later/g, (_, months) => `${months} ay sonra`)
  output = output.replace(/(\d+)dk önce/g, (_, mins) => `${mins}m ago`)
  output = output.replace(/(\d+)m ago/g, (_, mins) => `${mins}dk önce`)
  output = output.replace(/(\d+)sa önce/g, (_, hours) => `${hours}h ago`)
  output = output.replace(/(\d+)h ago/g, (_, hours) => `${hours}sa önce`)
  output = output.replace(/(\d+)g önce/g, (_, days) => `${days}d ago`)
  output = output.replace(/(\d+)d ago/g, (_, days) => `${days}g önce`)
  output = output.replace(/(\d+)g$/g, (_, days) => `${days}d`)
  output = output.replace(/(\d+)d$/g, (_, days) => `${days}g`)

  return output
}
