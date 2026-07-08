/**
 * nasa.js — NASA APOD (Astronomy Picture of the Day) Widget
 */

import config from '../config.js'
import { db } from '../utils/db.js'

const CACHE_KEY = 'nasa_apod_cache'

export function createNasaWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card nasa-widget wide'
  card.dataset.widgetId = 'nasa'

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <span>🚀</span> NASA Günün Görseli
      </div>
      <div class="widget-actions">
        <button class="widget-action-btn" id="nasa-refresh-btn" title="Yenile">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        </button>
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body" id="nasa-body" style="padding:0; display:flex; flex-direction:column; min-height:280px; position:relative;">
      <div class="nasa-loading" style="display:flex;align-items:center;justify-content:center;height:280px;">
        <div class="loading-spinner"></div>
      </div>
    </div>
  `

  const body = card.querySelector('#nasa-body')

  function renderData(data) {
    const isVideo = data.media_type === 'video'
    const imgUrl = data.hdurl || data.url

    body.innerHTML = `
      <div style="position:relative; width:100%; overflow:hidden; border-radius:0 0 0 0;">
        ${isVideo
          ? `<div style="position:relative;padding-top:56.25%;background:#000;">
               <iframe src="${data.url}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;" allowfullscreen></iframe>
             </div>`
          : `<img
               src="${imgUrl}"
               alt="${data.title}"
               style="width:100%; max-height:260px; object-fit:cover; display:block; background:#111;"
               onerror="this.src='${data.url}'"
             />`
        }
        <div style="position:absolute;top:8px;right:8px;background:rgba(0,0,0,0.6);color:#fff;font-size:10px;padding:2px 6px;border-radius:4px;backdrop-filter:blur(4px);">${data.date}</div>
      </div>
      <div style="padding:12px 14px;">
        <h4 style="font-size:13px; font-weight:700; margin-bottom:6px; line-height:1.4;">${data.title}</h4>
        <p style="font-size:11px; color:var(--text-secondary); line-height:1.6; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden;">
          ${data.explanation}
        </p>
        ${data.copyright ? `<div style="font-size:10px; color:var(--text-muted); margin-top:6px;">© ${data.copyright}</div>` : ''}
      </div>
    `
  }

  async function loadData() {
    body.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:280px;"><div class="loading-spinner"></div></div>`

    // Try cache first (today's data)
    try {
      const cached = await db.get(CACHE_KEY)
      if (cached && cached.date === new Date().toISOString().slice(0, 10)) {
        renderData(cached)
        return
      }
    } catch (_) {}

    try {
      const apiKey = config.nasa.apiKey || 'DEMO_KEY'
      const res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${apiKey}&thumbs=true`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()

      // Cache it
      try { await db.set(CACHE_KEY, data) } catch (_) {}

      renderData(data)
    } catch (err) {
      body.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:280px;gap:12px;padding:20px;text-align:center;">
          <span style="font-size:32px;">🔭</span>
          <div style="font-size:13px;font-weight:600;">NASA verisi alınamadı</div>
          <div style="font-size:11px;color:var(--text-muted);">${err.message}</div>
          <div style="font-size:11px;color:var(--text-muted);">.env dosyasında VITE_NASA_API_KEY değişkenini kontrol edin.</div>
          <button onclick="this.closest('.nasa-widget').querySelector('#nasa-refresh-btn').click()" style="margin-top:8px;padding:6px 16px;border-radius:6px;background:var(--accent-1);color:#fff;border:none;cursor:pointer;font-size:12px;">Tekrar Dene</button>
        </div>
      `
    }
  }

  card.querySelector('#nasa-refresh-btn').addEventListener('click', loadData)
  loadData()

  return card
}
