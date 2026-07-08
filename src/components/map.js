/**
 * map.js — Map widget with default location
 */

export function createMapWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card map-widget wide'
  card.dataset.widgetId = 'map'
  
  card.style.setProperty('--widget-accent', 'linear-gradient(135deg, #4285F4, #34A853)')

  const defaultLocation = "RS Otomotiv Grubu - Genel Merkez, Cevizli, Tugay Yolu Cd. No:59, 34846 Maltepe/İstanbul"

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <span>📍</span> Harita
      </div>
      <div class="widget-actions">
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body" style="padding: 0; min-height: 240px; display:flex; flex-direction:column;">
      <iframe 
        width="100%" 
        height="100%" 
        style="border:0; flex:1;" 
        loading="lazy" 
        allowfullscreen 
        referrerpolicy="no-referrer-when-downgrade" 
        src="https://www.google.com/maps?q=${encodeURIComponent(defaultLocation)}&output=embed">
      </iframe>
    </div>
  `

  return card
}
