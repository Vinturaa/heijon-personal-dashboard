/**
 * history.js — Tarihte Bugün Widget
 */

export function createHistoryWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card history-widget'
  card.dataset.widgetId = 'history'
  
  card.style.setProperty('--widget-accent', 'linear-gradient(135deg, #8a2387, #e94057, #f27121)')

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <span>📜</span> Tarihte Bugün
      </div>
      <div class="widget-actions">
        <button class="widget-action-btn" id="history-refresh-btn" title="Yenile">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        </button>
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body" id="history-body" style="padding:var(--gap-md); min-height: 200px;">
      <div style="display:flex;align-items:center;justify-content:center;height:100%;"><div class="loading-spinner"></div></div>
    </div>
  `

  const body = card.querySelector('#history-body')

  async function loadData() {
    body.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;"><div class="loading-spinner"></div></div>`
    
    try {
      const today = new Date()
      const month = String(today.getMonth() + 1).padStart(2, '0')
      const day = String(today.getDate()).padStart(2, '0')
      
      const res = await fetch(`https://tr.wikipedia.org/api/rest_v1/feed/onthisday/events/${month}/${day}`)
      if (!res.ok) throw new Error('Wikipedia API error')
      const data = await res.json()

      if (!data.events || data.events.length === 0) {
        throw new Error('Olay bulunamadı')
      }

      const sortedEvents = data.events.sort((a, b) => parseInt(b.year) - parseInt(a.year))

      body.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:12px; max-height: 300px; overflow-y: auto; padding-right: 5px;">
          ${sortedEvents.map(ev => `
            <div style="background:var(--glass-bg); padding:10px; border-radius:8px; border-left: 3px solid var(--accent-3);">
              <div style="font-size:14px; font-weight:700; color:var(--text-primary); margin-bottom:4px;">Yıl: ${ev.year}</div>
              <div style="font-size:12px; color:var(--text-secondary); line-height:1.4;">${ev.text}</div>
            </div>
          `).join('')}
        </div>
      `
    } catch (err) {
      body.innerHTML = `
        <div class="text-muted text-sm" style="text-align:center;padding:40px 20px;">
          Tarihte bugün verisi alınamadı.
        </div>
      `
    }
  }

  card.querySelector('#history-refresh-btn').addEventListener('click', loadData)
  
  loadData()

  return card
}
