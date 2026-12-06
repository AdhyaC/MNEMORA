import { useState } from 'react'
import { sendDraft } from '../services/api'
import { msg } from '../services/requests'
import { Pill, Modal, ErrorBox } from './Ui'

const PRIORITY = { high: 'bad', medium: 'warn', low: 'muted' }
const REPLY = { needs_reply: 'warn', already_replied: 'ok', no_reply_needed: 'muted', uncertain: 'muted' }

export function EmailResult({ data, onDraftReply }) {
  const [confirm, setConfirm] = useState(false)
  const [send, setSend] = useState({ state: 'idle', text: '' })

  // reply_drafts can be an array, or a single object when a draft already exists
  const drafts = Array.isArray(data.reply_drafts) ? data.reply_drafts : data.reply_drafts ? [data.reply_drafts] : []
  const draftId = drafts.length === 1 && typeof data.id === 'string' ? data.id : null

  async function doSend() {
    setConfirm(false)
    setSend({ state: 'sending', text: '' })
    try {
      const res = await sendDraft(draftId)
      setSend(
        res.success
          ? { state: 'sent', text: res.message }
          : { state: 'error', text: res.message || 'Sending failed.' }
      )
    } catch (e) {
      setSend({ state: 'error', text: e.message })
    }
  }

  return (
    <div>
      {data.briefing && <p className="lead">{data.briefing}</p>}
      <p className="muted small">
        Analysing emails also saves reply drafts to your Gmail Drafts for anything that needs an answer. Nothing is sent
        automatically.
      </p>

      <h4>Important emails</h4>
      {data.important_emails && data.important_emails.length ? (
        <ul className="rows">
          {data.important_emails.map((m, i) => (
            <li className="row-item" key={m.emailId || i}>
              <div>
                <div className="row-title">{m.subject}</div>
                <div className="row-meta">
                  <span>{m.sender}</span>
                  <Pill tone={PRIORITY[m.priority] || 'muted'}>{m.priority}</Pill>
                </div>
                <div className="muted small">{m.reason}</div>
              </div>
              {onDraftReply && (
                <button className="btn small" onClick={() => onDraftReply(m)}>
                  Draft reply
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">None.</p>
      )}

      {data.tasks && data.tasks.length > 0 && (
        <>
          <h4>Tasks</h4>
          <ul className="rows">
            {data.tasks.map((t, i) => (
              <li className="row-item" key={i}>
                <div>
                  {t.task} {t.deadline && <span className="muted small">- due {t.deadline}</span>}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {data.waiting_on && data.waiting_on.length > 0 && (
        <>
          <h4>Waiting on</h4>
          <ul className="rows">
            {data.waiting_on.map((w, i) => (
              <li className="row-item" key={i}>
                {w.item}
              </li>
            ))}
          </ul>
        </>
      )}

      {drafts.length > 0 && (
        <>
          <h4>Reply drafts (saved in Gmail Drafts)</h4>
          {drafts.map((d, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div className="row-title">{d.subject}</div>
              <div className="muted small">To: {d.recipient}</div>
              <pre>{d.draft_body}</pre>
              {d.reason && <div className="muted small">{d.reason}</div>}
            </div>
          ))}
          {draftId && send.state !== 'sent' && (
            <button className="btn primary" onClick={() => setConfirm(true)} disabled={send.state === 'sending'}>
              {send.state === 'sending' ? 'Sending...' : 'Review and send'}
            </button>
          )}
          {send.state === 'sent' && <p style={{ color: 'var(--teal)' }}>{send.text}</p>}
          {send.state === 'error' && <ErrorBox text={send.text} />}
        </>
      )}

      {data.reply_detection && data.reply_detection.length > 0 && (
        <details>
          <summary>Reply detection and categories</summary>
          <ul className="rows">
            {data.reply_detection.map((r, i) => {
              const cat = (data.email_categories || []).find((c) => c.emailId === r.emailId)
              return (
                <li className="row-item" key={r.emailId || i}>
                  <div>
                    <div className="row-title">{r.subject}</div>
                    <div className="muted small">{r.reason}</div>
                  </div>
                  <div className="row-actions">
                    {cat && <Pill>{cat.category}</Pill>}
                    <Pill tone={REPLY[r.reply_status] || 'muted'}>{r.reply_status}</Pill>
                  </div>
                </li>
              )
            })}
          </ul>
        </details>
      )}

      {confirm && (
        <Modal title="Send this email?" onClose={() => setConfirm(false)}>
          <dl className="proposal">
            <div>
              <dt>To</dt>
              <dd>{drafts[0].recipient}</dd>
            </div>
            <div>
              <dt>Subject</dt>
              <dd>{drafts[0].subject}</dd>
            </div>
          </dl>
          <pre>{drafts[0].draft_body}</pre>
          <p className="muted small">The version saved in Gmail Drafts is what gets sent. Edit it there first if needed.</p>
          <div className="modal-actions">
            <button className="btn ghost" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button className="btn primary" onClick={doSend}>
              Send email
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function EmailTools({ onAsk }) {
  const [searchBy, setSearchBy] = useState('from')
  const [searchText, setSearchText] = useState('')
  const [draft, setDraft] = useState({ who: '', subject: '', notes: '' })

  function search(ev) {
    ev.preventDefault()
    const text = searchText.trim()
    if (!text) return
    onAsk(searchBy === 'from' ? msg.emailsFrom(text) : msg.emailsAbout(text))
  }

  function createDraft(ev) {
    ev.preventDefault()
    if (!draft.who.trim()) return
    onAsk(msg.draftReply({ who: draft.who.trim(), subject: draft.subject.trim(), notes: draft.notes.trim() }))
  }

  return (
    <div>
      <form className="inline-form" onSubmit={search}>
        <select value={searchBy} onChange={(e) => setSearchBy(e.target.value)}>
          <option value="from">Emails from</option>
          <option value="about">Emails about</option>
        </select>
        <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Name or topic" />
        <button className="btn">Search</button>
      </form>

      <form className="form" onSubmit={createDraft}>
        <label>
          Draft a reply to (sender)
          <input value={draft.who} onChange={(e) => setDraft({ ...draft, who: e.target.value })} required />
        </label>
        <label>
          About (subject, optional)
          <input value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
        </label>
        <label className="wide">
          What should the reply say? (optional)
          <input value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
        </label>
        <div className="form-actions">
          <button className="btn primary">Create draft</button>
        </div>
      </form>
    </div>
  )
}