/**
 * mail-service.js — Gmail API integration (OAuth 2.0 PKCE + Google Identity Services)
 */

import config from '../config.js'
import { addNotification, showToast } from './notification-service.js'

let tokenClient = null
let accessToken = null
let lastMailIds = new Set()

export function isGmailConfigured() {
  return !!(config.gmail.clientId && config.gmail.clientId !== 'your_google_oauth_client_id_here')
}

export function isSignedIn() {
  return !!accessToken
}

export async function initGmailAuth(onAuthChange) {
  if (!isGmailConfigured()) return

  await loadGsiScript()

  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: config.gmail.clientId,
    scope: config.gmail.scopes,
    callback: (response) => {
      if (response.error) {
        console.error('[Gmail] Auth error:', response.error)
        showToast('Gmail bağlantısı başarısız', 'error')
        return
      }
      accessToken = response.access_token
      onAuthChange?.(true)
      showToast('Gmail bağlandı', 'success')
      // Start polling for new mails
      startMailPoller(onAuthChange)
    },
  })
}

function loadGsiScript() {
  return new Promise((resolve) => {
    if (window.google?.accounts) { resolve(); return }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.onload = resolve
    document.head.appendChild(script)
  })
}

export function signIn() {
  if (!tokenClient) {
    showToast('Gmail henüz hazır değil', 'warning')
    return
  }
  tokenClient.requestAccessToken({ prompt: 'consent' })
}

export function signOut() {
  if (accessToken) {
    google.accounts.oauth2.revoke(accessToken)
  }
  accessToken = null
}

export async function fetchMails(maxResults = config.gmail.maxResults) {
  if (!accessToken) return []

  try {
    // List unread messages
    const listRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?labelIds=INBOX&q=is:unread&maxResults=${maxResults}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    )

    if (!listRes.ok) throw new Error(`HTTP ${listRes.status}`)
    const list = await listRes.json()
    if (!list.messages?.length) return []

    // Fetch each message details in parallel
    const details = await Promise.all(
      list.messages.map(m =>
        fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        ).then(r => r.json())
      )
    )

    const mails = details.map(msg => {
      const headers = {}
      msg.payload?.headers?.forEach(h => { headers[h.name] = h.value })
      const from = headers['From'] || ''
      const nameMatch = from.match(/^"?(.+?)"?\s*</)
      return {
        id: msg.id,
        sender: nameMatch ? nameMatch[1].trim() : from.replace(/<.*>/, '').trim(),
        email: (from.match(/<(.+?)>/) || [])[1] || from,
        subject: headers['Subject'] || '(Konu yok)',
        date: headers['Date'] || '',
        unread: msg.labelIds?.includes('UNREAD'),
        link: `https://mail.google.com/mail/u/0/#inbox/${msg.id}`,
      }
    })

    // Check for new mails
    mails.forEach(m => {
      if (!lastMailIds.has(m.id)) {
        addNotification({
          type: 'mail',
          title: m.sender,
          subtitle: m.subject,
          link: m.link,
        })
      }
    })
    lastMailIds = new Set(mails.map(m => m.id))

    return mails
  } catch (err) {
    console.error('[Gmail] Fetch error:', err)
    if (err.message.includes('401')) {
      accessToken = null
    }
    return []
  }
}

let pollerTimer = null

export function startMailPoller(onUpdate) {
  if (pollerTimer) clearInterval(pollerTimer)
  // Poll every 2 minutes
  pollerTimer = setInterval(async () => {
    if (!accessToken) return
    await fetchMails()
    onUpdate?.()
  }, 2 * 60 * 1000)
}

export function stopMailPoller() {
  if (pollerTimer) clearInterval(pollerTimer)
}
