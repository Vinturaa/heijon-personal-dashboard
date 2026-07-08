/**
 * crypto.js — Crypto, Currency, and Gold Widget
 * - BTC/ETH: Binance API
 * - USD/EUR TRY rates: ExchangeRate-API
 * - Gold (XAU): metals.live (free, no key)
 */

export function createCryptoWidget() {
  const card = document.createElement('div')
  card.className = 'widget-card crypto-widget'
  card.dataset.widgetId = 'crypto'

  card.style.setProperty('--widget-accent', 'linear-gradient(135deg, #f3ba2f, #627eea)')

  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title">
        <span>💰</span> Finans &amp; Kripto
      </div>
      <div class="widget-actions">
        <button class="widget-action-btn" id="crypto-refresh-btn" title="Yenile">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        </button>
        <div class="drag-handle" title="Taşı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm8-16a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4zm0 8a2 2 0 100-4 2 2 0 000 4z"/></svg>
        </div>
      </div>
    </div>
    <div class="widget-body" id="crypto-body">
      <div style="display:flex;align-items:center;justify-content:center;padding:24px;">
        <div class="loading-spinner"></div>
      </div>
    </div>
  `

  const body = card.querySelector('#crypto-body')

  async function loadData() {
    body.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:24px;"><div class="loading-spinner"></div></div>`

    try {
      // Fetch Crypto (Binance)
      const cryptoRes = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbols=["BTCUSDT","ETHUSDT"]')
      const cryptoData = await cryptoRes.json()
      const btc = cryptoData.find(c => c.symbol === 'BTCUSDT')
      const eth = cryptoData.find(c => c.symbol === 'ETHUSDT')

      // Fetch USD/EUR to TRY (ExchangeRate-API)
      const fiatRes = await fetch('https://api.exchangerate-api.com/v4/latest/USD')
      const fiatData = await fiatRes.json()
      const tryRate = fiatData.rates.TRY
      const eurTry = fiatData.rates.TRY / fiatData.rates.EUR

      // Gold price per troy oz in USD (metals.live free API)
      // XAU per troy oz → 1 troy oz = 31.1035 grams
      let goldGram = null
      try {
        const goldRes = await fetch('https://api.metals.live/v1/spot/gold')
        const goldData = await goldRes.json()
        // Response: [{ gold: price_per_troy_oz }]
        const goldOz = goldData[0]?.gold
        if (goldOz) {
          goldGram = (goldOz / 31.1035) * tryRate // in TRY per gram
        }
      } catch (_) {
        // Alternative: use frankfurter XAUUSD fallback
        try {
          const altRes = await fetch('https://api.frankfurter.app/latest?from=XAU&to=TRY')
          const altData = await altRes.json()
          if (altData.rates?.TRY) {
            goldGram = altData.rates.TRY / 31.1035
          }
        } catch (_2) {}
      }

      function formatPrice(price, decimals = 2) {
        return parseFloat(price).toLocaleString('tr-TR', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      }

      function formatChange(changeStr) {
        const val = parseFloat(changeStr)
        const isPos = val >= 0
        const color = isPos ? 'var(--color-success)' : 'var(--color-danger)'
        return `<span style="color:${color}; font-size:11px; font-weight:600;">${isPos ? '▲' : '▼'} ${Math.abs(val).toFixed(2)}%</span>`
      }

      function row(icon, iconBg, iconColor, label, value, change = '') {
        return `
          <div style="display:flex; justify-content:space-between; align-items:center; background:var(--glass-bg); padding:10px 12px; border-radius:8px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <div style="width:26px; height:26px; border-radius:50%; background:${iconBg}; display:flex; align-items:center; justify-content:center; font-weight:bold; font-size:12px; color:${iconColor};">${icon}</div>
              <span style="font-weight:600; font-size:14px;">${label}</span>
            </div>
            <div style="text-align:right;">
              <div style="font-size:14px; font-weight:600;">${value}</div>
              ${change}
            </div>
          </div>
        `
      }

      body.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${row('B', '#f3ba2f', '#000', 'BTC', '$' + formatPrice(btc.lastPrice), formatChange(btc.priceChangePercent))}
          ${row('E', '#627eea', '#fff', 'ETH', '$' + formatPrice(eth.lastPrice), formatChange(eth.priceChangePercent))}
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div style="background:var(--glass-bg); padding:10px 12px; border-radius:8px; text-align:center;">
              <div style="font-size:10px; color:var(--text-muted); text-transform:uppercase; margin-bottom:4px;">USD / TRY</div>
              <div style="font-size:16px; font-weight:700;">₺${formatPrice(tryRate)}</div>
            </div>
            <div style="background:var(--glass-bg); padding:10px 12px; border-radius:8px; text-align:center;">
              <div style="font-size:10px; color:var(--text-muted); text-transform:uppercase; margin-bottom:4px;">EUR / TRY</div>
              <div style="font-size:16px; font-weight:700;">₺${formatPrice(eurTry)}</div>
            </div>
          </div>
          ${goldGram !== null ? `
            <div style="background:linear-gradient(135deg, rgba(255,215,0,0.15), rgba(255,165,0,0.08)); border:1px solid rgba(255,215,0,0.3); padding:10px 12px; border-radius:8px; display:flex; justify-content:space-between; align-items:center;">
              <div style="display:flex; align-items:center; gap:8px;">
                <div style="width:26px; height:26px; border-radius:50%; background:linear-gradient(135deg,#ffd700,#b8860b); display:flex; align-items:center; justify-content:center; font-size:14px;">🥇</div>
                <div>
                  <div style="font-weight:600; font-size:13px;">Gram Altın</div>
                  <div style="font-size:10px; color:var(--text-muted);">24 Ayar · TRY/gr</div>
                </div>
              </div>
              <div style="font-size:17px; font-weight:800; color:#ffd700;">₺${formatPrice(goldGram)}</div>
            </div>
          ` : ''}
          <div style="text-align:right; font-size:10px; color:var(--text-muted); padding-top:2px;">Son güncelleme: ${new Date().toLocaleTimeString('tr-TR', {hour:'2-digit',minute:'2-digit'})}</div>
        </div>
      `
    } catch (err) {
      body.innerHTML = `<div class="text-muted text-sm" style="text-align:center;padding:24px 0;">Veri alınamadı: ${err.message}</div>`
    }
  }

  card.querySelector('#crypto-refresh-btn').addEventListener('click', loadData)
  loadData()

  const interval = setInterval(loadData, 5 * 60 * 1000)
  card._cleanup = () => clearInterval(interval)

  return card
}
