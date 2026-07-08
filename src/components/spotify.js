/**
 * spotify.js — Spotify Embed Widget
 */

import { storage } from '../utils/storage.js'

export function createSpotifyWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card spotify-widget'
  card.dataset.widgetId = 'spotify'
  
  card.style.setProperty('--widget-accent', 'linear-gradient(135deg, #1DB954, #191414)')

  const defaultPlaylist = storage.get('spotify_url', 'https://open.spotify.com/embed/playlist/37i9dQZF1DX8Uebhn9wzrS')

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <span style="color:#1DB954">🎧</span> Spotify
      </div>
      <div class="widget-actions">
        <button class="widget-action-btn" id="spotify-edit-btn" title="Çalma listesini değiştir">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body" style="padding: 0; min-height: 152px;">
      <iframe 
        id="spotify-iframe"
        style="border-radius:0; width:100%; height:100%; border:none; min-height: 152px;" 
        src="${defaultPlaylist}?utm_source=generator&theme=0" 
        width="100%" 
        height="100%" 
        frameBorder="0" 
        allowfullscreen="" 
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
        loading="lazy">
      </iframe>
    </div>

    <!-- Edit Modal -->
    <div class="modal-overlay hidden" id="spotify-modal">
      <div class="modal-box" style="max-width:360px">
        <div class="modal-header">
          <h2>Spotify Linki</h2>
          <button class="modal-close" id="spotify-modal-close">✕</button>
        </div>
        <div class="form-group">
          <label class="form-label">Spotify Embed / URL</label>
          <input type="text" class="form-input" id="spotify-url-input" placeholder="https://open.spotify.com/playlist/..." value="${defaultPlaylist.replace('/embed', '')}" />
        </div>
        <div class="form-footer">
          <button class="btn btn-primary btn-full" id="spotify-save-btn">Kaydet</button>
        </div>
      </div>
    </div>
  `

  const modal = card.querySelector('#spotify-modal')
  const input = card.querySelector('#spotify-url-input')
  const iframe = card.querySelector('#spotify-iframe')

  card.querySelector('#spotify-edit-btn').addEventListener('click', () => {
    modal.classList.remove('hidden')
  })

  card.querySelector('#spotify-modal-close').addEventListener('click', () => {
    modal.classList.add('hidden')
  })

  card.querySelector('#spotify-save-btn').addEventListener('click', () => {
    let url = input.value.trim()
    if (url) {
      // transform standard URL to embed URL if needed
      if (url.includes('open.spotify.com') && !url.includes('/embed/')) {
        url = url.replace('open.spotify.com/', 'open.spotify.com/embed/')
      }
      storage.set('spotify_url', url)
      iframe.src = `${url}?utm_source=generator&theme=0`
    }
    modal.classList.add('hidden')
  })

  return card
}
