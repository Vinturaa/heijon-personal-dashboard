/**
 * search-bar.js — Header search bar with calculator support
 */

export function initSearchBar(container) {
  container.innerHTML = `
    <div class="search-bar-wrapper">
      <div class="search-bar-inner">
        <select class="search-engine-select" id="search-engine" title="Arama motoru seç">
          <option value="google">G</option>
          <option value="youtube">YT</option>
          <option value="wikipedia">WP</option>
          <option value="github">GH</option>
        </select>
        <div class="search-divider"></div>
        <input
          type="search"
          id="main-search-input"
          class="search-input"
          placeholder="Ara veya hesapla... (2+2, 15% 200)"
          autocomplete="off"
          spellcheck="false"
        />
        <button class="search-icon" id="search-submit-btn" title="Ara">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
        </button>
        <kbd class="search-shortcut">⌘K</kbd>
      </div>
      <div id="calc-result" class="calc-result hidden"></div>
    </div>
  `

  const input = container.querySelector('#main-search-input')
  const engineSelect = container.querySelector('#search-engine')
  const submitBtn = container.querySelector('#search-submit-btn')
  const calcResult = container.querySelector('#calc-result')

  const ENGINES = {
    google: q => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
    youtube: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
    wikipedia: q => `https://tr.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`,
    github: q => `https://github.com/search?q=${encodeURIComponent(q)}`,
  }

  // Safe math expression evaluator
  function tryCalc(expr) {
    // Normalize Turkish notation and percent
    let normalized = expr
      .replace(/,/g, '.')
      .replace(/(\d+)\s*%\s*(\d+)/g, '($1 * $2 / 100)') // 15% 200 → (15 * 200 / 100)
      .replace(/(\d+)%/g, '($1/100)')                     // 50% → (50/100)
      .replace(/\^/g, '**')                               // x^2 → x**2
      .replace(/[^0-9+\-*/().% ]/g, '')                   // strip non-math chars

    // Must contain an operator
    if (!/[+\-*/^]/.test(normalized)) return null
    if (!normalized.trim()) return null

    try {
      // eslint-disable-next-line no-new-func
      const result = Function(`"use strict"; return (${normalized})`)()
      if (!isFinite(result)) return null
      // Round to 10 decimal places to avoid float noise
      const rounded = Math.round(result * 1e10) / 1e10
      return rounded
    } catch {
      return null
    }
  }

  function showCalcResult(val, expr) {
    if (val === null) {
      calcResult.classList.add('hidden')
      return
    }
    calcResult.classList.remove('hidden')
    calcResult.innerHTML = `
      <span class="calc-expr">${expr.trim()}</span>
      <span class="calc-eq">=</span>
      <span class="calc-val">${val.toLocaleString('tr-TR', { maximumFractionDigits: 10 })}</span>
      <button class="calc-copy" title="Kopyala" onclick="navigator.clipboard.writeText('${val}')">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      </button>
    `
  }

  function doSearch() {
    const q = input.value.trim()
    if (!q) return

    // If Enter is pressed on a calc result, open search
    const engine = engineSelect.value
    const url = ENGINES[engine]?.(q)
    if (url) window.open(url, '_blank', 'noopener')
  }

  input.addEventListener('input', () => {
    const val = input.value
    const result = tryCalc(val)
    showCalcResult(result, val)
  })

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const val = input.value.trim()
      const result = tryCalc(val)
      if (result !== null) {
        // Fill input with result
        input.value = String(result)
        showCalcResult(null, '')
      } else {
        doSearch()
      }
    }
    if (e.key === 'Escape') {
      input.blur()
      showCalcResult(null, '')
    }
  })

  submitBtn.addEventListener('click', doSearch)

  // Global keyboard shortcut Ctrl+K / Cmd+K
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault()
      input.focus()
      input.select()
    }
  })
}
