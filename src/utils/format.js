const TZ = 'Asia/Kolkata'

export function formatWhen(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d)) return String(iso)
  const dateOnly = String(iso).length <= 10
  return d.toLocaleString(
    'en-IN',
    dateOnly
      ? { weekday: 'short', day: 'numeric', month: 'short', timeZone: TZ }
      : { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: TZ }
  )
}

export function formatRange(start, end) {
  if (!start) return ''
  const s = formatWhen(start)
  if (!end || String(start).length <= 10) return s
  const e = new Date(end)
  if (isNaN(e)) return s
  return `${s} - ${e.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: TZ })}`
}

// "2026-12-10T15:00:00+05:30" -> { date: "2026-12-10", time: "15:00" }
export function splitIso(iso) {
  if (!iso) return { date: '', time: '' }
  if (String(iso).length <= 10) return { date: String(iso), time: '' }
  const d = new Date(iso)
  if (isNaN(d)) return { date: '', time: '' }
  const [date, time] = d.toLocaleString('sv-SE', { timeZone: TZ }).split(' ')
  return { date, time: time.slice(0, 5) }
}

// Returns an error string if the response is a failure, otherwise ''
export function responseError(res) {
  if (!res) return ''
  if (res.error === true) return res.briefing || 'Something went wrong.'
  if (res.success === false && !res.requiresApproval) {
    let text = res.message || (typeof res.error === 'string' ? res.error : 'Request failed.')
    if (res.matches && res.matches.length) {
      text += ' Matches: ' + res.matches.map((m) => m.title).join(', ')
    }
    return text
  }
  return ''
}

// Which panel's data changed after a successful action
export function topicOf(res) {
  if (!res || res.success === false) return null
  const type = res.type || ''
  if (type === 'commitment_extraction' && res.saved) return 'commitments'
  if (['commitment_created', 'commitment_updated', 'commitment_completed', 'commitment_deleted'].includes(type)) {
    return 'commitments'
  }
  const message = String(res.message || '')
  if (/^Event (created|updated|deleted)/.test(message)) return 'events'
  if (/^(Reminder saved|Marked as done|Reminder deleted)/.test(message)) return 'reminders'
  return null
}