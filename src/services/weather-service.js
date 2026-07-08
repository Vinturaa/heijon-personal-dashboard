/**
 * weather-service.js — Open-Meteo API integration (No API Key required)
 */

import config from '../config.js'
import { addNotification, showToast } from './notification-service.js'

const CACHE_KEY = 'weather_cache'
const CACHE_TTL = 30 * 60 * 1000 // 30 min

function getWmoIconEmoji(code, isDay = 1) {
  const mapDay = {
    0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
    45: '🌫️', 48: '🌫️',
    51: '🌦️', 53: '🌦️', 55: '🌧️', 56: '🌦️', 57: '🌧️',
    61: '🌧️', 63: '🌧️', 65: '🌧️', 66: '🌧️', 67: '🌧️',
    71: '❄️', 73: '❄️', 75: '❄️', 77: '❄️',
    80: '🌧️', 81: '🌧️', 82: '🌧️',
    85: '❄️', 86: '❄️',
    95: '⛈️', 96: '⛈️', 99: '⛈️'
  }
  const mapNight = {
    0: '🌙', 1: '🌙', 2: '☁️', 3: '☁️',
    45: '🌫️', 48: '🌫️',
    51: '🌧️', 53: '🌧️', 55: '🌧️', 56: '🌧️', 57: '🌧️',
    61: '🌧️', 63: '🌧️', 65: '🌧️', 66: '🌧️', 67: '🌧️',
    71: '❄️', 73: '❄️', 75: '❄️', 77: '❄️',
    80: '🌧️', 81: '🌧️', 82: '🌧️',
    85: '❄️', 86: '❄️',
    95: '⛈️', 96: '⛈️', 99: '⛈️'
  }
  return (isDay ? mapDay[code] : mapNight[code]) || '🌡️'
}

function getWmoDesc(code) {
  const map = {
    0: 'Açık', 1: 'Çoğunlukla Açık', 2: 'Parçalı Bulutlu', 3: 'Çok Bulutlu',
    45: 'Sisli', 48: 'Kırağılı Sis',
    51: 'Hafif Çisenti', 53: 'Çisenti', 55: 'Yoğun Çisenti',
    61: 'Hafif Yağmur', 63: 'Yağmur', 65: 'Şiddetli Yağmur',
    71: 'Hafif Kar', 73: 'Kar', 75: 'Yoğun Kar', 77: 'Kar Taneleri',
    80: 'Hafif Sağanak Yağış', 81: 'Sağanak Yağış', 82: 'Şiddetli Sağanak Yağış',
    85: 'Hafif Kar Sağanağı', 86: 'Yoğun Kar Sağanağı',
    95: 'Gök Gürültülü Fırtına', 96: 'Dolu ve Gök Gürültülü Fırtına', 99: 'Şiddetli Dolu ve Fırtına'
  }
  return map[code] || 'Bilinmiyor'
}

function getFromCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { data, ts } = JSON.parse(raw)
    if (Date.now() - ts > CACHE_TTL) return null
    return data
  } catch { return null }
}

function setCache(data) {
  localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }))
}

export async function fetchWeather(city = config.weather.defaultCity) {
  const cached = getFromCache()
  if (cached && cached.city.toLowerCase() === city.toLowerCase()) return cached

  try {
    // 1. Geocoding
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=tr&format=json`)
    if (!geoRes.ok) throw new Error(`Geo HTTP ${geoRes.status}`)
    const geoData = await geoRes.json()
    if (!geoData.results || !geoData.results.length) throw new Error('Şehir bulunamadı')
    
    const location = geoData.results[0]
    const { latitude, longitude, name, country } = location

    // 2. Weather Data
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`)
    if (!weatherRes.ok) throw new Error(`Weather HTTP ${weatherRes.status}`)
    const wData = await weatherRes.json()

    const current = wData.current
    const daily = wData.daily

    const days = daily.time.slice(0, 5).map((date, i) => ({
      date,
      icon: getWmoIconEmoji(daily.weather_code[i], 1),
      tempMax: Math.round(daily.temperature_2m_max[i]),
      tempMin: Math.round(daily.temperature_2m_min[i]),
      desc: getWmoDesc(daily.weather_code[i]),
    }))

    const data = {
      city: name,
      country: country,
      temp: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      desc: getWmoDesc(current.weather_code),
      icon: getWmoIconEmoji(current.weather_code, current.is_day),
      humidity: current.relative_humidity_2m,
      wind: Math.round(current.wind_speed_10m),
      visibility: null, // Open-Meteo current visibility is not standard, skip
      forecast: days,
      updatedAt: new Date().toISOString(),
    }

    setCache(data)
    return data
  } catch (err) {
    console.error('[Weather] API error:', err)
    showToast('Hava durumu verisi alınamadı', 'error')
    return getMockWeather(city)
  }
}

function getMockWeather(city) {
  return {
    city,
    temp: 28,
    feelsLike: 30,
    desc: 'parçalı bulutlu',
    icon: '⛅',
    humidity: 65,
    wind: 18,
    visibility: 10,
    forecast: [
      { date: '', icon: '☀️', tempMax: 31, tempMin: 20, desc: 'açık' },
      { date: '', icon: '⛅', tempMax: 29, tempMin: 19, desc: 'parçalı bulutlu' },
      { date: '', icon: '🌦️', tempMax: 25, tempMin: 17, desc: 'hafif yağmurlu' },
      { date: '', icon: '🌧️', tempMax: 22, tempMin: 16, desc: 'yağmurlu' },
      { date: '', icon: '☀️', tempMax: 27, tempMin: 18, desc: 'açık' },
    ],
    updatedAt: new Date().toISOString(),
    isMock: true,
  }
}
