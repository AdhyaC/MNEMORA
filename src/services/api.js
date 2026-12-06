const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL
const APPROVE_URL = import.meta.env.VITE_N8N_APPROVE_URL
const USER_ID = import.meta.env.VITE_USER_ID

// Requests run strictly one after another, so the n8n test URL never receives two at once.
let chain = Promise.resolve()
function queue(task) {
  const result = chain.then(task)
  chain = result.catch(() => {})
  return result
}

async function post(url, body) {
  let res
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach n8n. Check that npm run dev is running and the proxy in vite.config.js is in place.')
  }

  const text = await res.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(
      `n8n answered with status ${res.status} instead of JSON. On the webhook-test URL, click "Execute workflow" in the n8n editor right before sending (each click serves one request). If you did, open that execution in n8n and check which node failed.`
    )
  }

  if (!res.ok && !data.message && !data.error) {
    throw new Error(`Request failed with status ${res.status}`)
  }
  return data
}

// Every feature goes through here: Groq in n8n reads the message and picks the intent.
export function sendMessage(message, approved = false) {
  return queue(() => post(WEBHOOK_URL, { message, userId: USER_ID, approved }))
}

// Sends an existing Gmail draft via the approval webhook.
export function sendDraft(draftId) {
  return queue(() => post(APPROVE_URL, { approved: true, draftId }))
}