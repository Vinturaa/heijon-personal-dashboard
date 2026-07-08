/**
 * settings.js — Settings modal with "Clear All Data" button
 */

import { db } from '../utils/db.js'
import { getLanguage, setLanguage, t } from '../utils/i18n.js'
import { storage } from '../utils/storage.js'

export function initSettingsModal() {
  const modal = document.createElement('div')
  modal.id = 'settings-modal'
  modal.className = 'modal-overlay hidden'
  modal.innerHTML = `
    <div class="modal-box" style="max-width:400px;">
      <div class="modal-header">
        <h3 class="modal-title">⚙️ Ayarlar</h3>
        <button class="modal-close" id="settings-close">&times;</button>
      </div>
      <div class="modal-body" style="padding:20px; display:flex; flex-direction:column; gap:16px;">

        <div class="settings-section">
          <div class="settings-label">Dil</div>
          <div class="settings-desc">Uygulama dili</div>
          <select id="language-select" class="form-select" style="margin-top:10px;">
            <option value="tr">Türkçe</option>
            <option value="en">English</option>
          </select>
        </div>

        <div class="settings-section">
          <div class="settings-label">Veri Yönetimi</div>
          <div class="settings-desc">Tüm notlar, alarmlar, widget tercihleri ve kayıtlı veriler silinir. Bu işlem geri alınamaz.</div>
          <button id="clear-all-btn" class="btn" style="margin-top:10px; background:var(--color-danger); color:#fff; border:none; padding:8px 16px; border-radius:8px; font-size:13px; font-weight:600; cursor:pointer; width:100%;">
            🗑️ Tüm Verileri Sil
          </button>
        </div>

        <div class="settings-section">
          <div class="settings-label">Hakkında</div>
          <div class="settings-desc">
            <b>Heijon</b> — Kişisel Yönetim Panosu<br>
            Tüm veriler yerel olarak tarayıcınızda saklanır.<br>
            Hiçbir veri sunuculara gönderilmez.
          </div>
        </div>

      </div>
    </div>
  `

  document.body.appendChild(modal)
  const languageSelect = document.querySelector('#language-select')
  languageSelect.value = getLanguage()
  languageSelect.addEventListener('change', e => setLanguage(e.target.value))

  document.querySelector('#settings-close').addEventListener('click', () => {
    modal.classList.add('hidden')
  })

  modal.addEventListener('click', e => {
    if (e.target === modal) modal.classList.add('hidden')
  })

  document.getElementById('clear-all-btn').addEventListener('click', async () => {
    const confirmed = confirm(
      t('Tüm Heijon verileri silinecek!\n\nNotlar, alarmlar, widget düzeni ve tüm ayarlar sıfırlanacak.\n\nDevam etmek istiyor musunuz?')
    )
    if (!confirmed) return

    try {
      // Clear IndexedDB
      await db.deleteAll()
      // Clear localStorage
      storage.clear()
      alert(t('Tüm veriler silindi. Sayfa yenileniyor...'))
      setTimeout(() => location.reload(), 500)
    } catch (err) {
      alert(t('Silme sırasında hata oluştu: ') + err.message)
    }
  })

  return {
    open: () => modal.classList.remove('hidden'),
    close: () => modal.classList.add('hidden'),
  }
}
