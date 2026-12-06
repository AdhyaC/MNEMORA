import { useState } from 'react'
import { useActions } from '../context/ActionContext'
import { Modal } from './Ui'
import { formatRange, splitIso } from '../utils/format'
import { msg } from '../services/requests'

function EditEventModal({ event, onClose }) {
  const { runAction } = useActions()
  const s = splitIso(event.start)
  const e = splitIso(event.end)
  const [form, setForm] = useState({ newTitle: '', date: s.date, start: s.time, end: e.time })
  const [err, setErr] = useState('')
  const set = (key) => (ev) => setForm({ ...form, [key]: ev.target.value })

  function submit(ev) {
    ev.preventDefault()
    const timeChanged = form.date !== s.date || form.start !== s.time || form.end !== e.time
    const newTitle = form.newTitle.trim()
    if (!newTitle && !timeChanged) return setErr('Change the name or the time first.')
    if (timeChanged && (!form.date || !form.start)) return setErr('Date and start time are both needed.')
    onClose()
    runAction(
      msg.updateEvent(event.title, {
        newTitle,
        date: timeChanged ? form.date : '',
        start: timeChanged ? form.start : '',
        end: timeChanged ? form.end : '',
      })
    )
  }

  return (
    <Modal title={`Edit "${event.title}"`} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="wide">
          New name (optional)
          <input value={form.newTitle} onChange={set('newTitle')} placeholder={event.title} />
        </label>
        <label>
          Date
          <input type="date" value={form.date} onChange={set('date')} />
        </label>
        <label>
          Start
          <input type="time" value={form.start} onChange={set('start')} />
        </label>
        <label>
          End
          <input type="time" value={form.end} onChange={set('end')} />
        </label>
        {err && <p className="wide" style={{ color: 'var(--danger)', margin: 0 }}>{err}</p>}
        <div className="form-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary">Save changes</button>
        </div>
      </form>
    </Modal>
  )
}

export default function EventList({ events, empty = 'No events.' }) {
  const { runAction } = useActions()
  const [editing, setEditing] = useState(null)

  if (!events || !events.length) return <p className="muted">{empty}</p>

  return (
    <>
      <ul className="rows">
        {events.map((ev) => (
          <li className="row-item" key={ev.id || ev.title + ev.start}>
            <div>
              <div className="row-title">{ev.title}</div>
              <div className="row-meta">{ev.when || formatRange(ev.start, ev.end)}</div>
            </div>
            <div className="row-actions">
              <button className="btn small ghost" onClick={() => setEditing(ev)}>
                Edit
              </button>
              <button className="btn small danger" onClick={() => runAction(msg.deleteEvent(ev.title))}>
                Delete
              </button>
              {ev.link && (
                <a className="btn small ghost" href={ev.link} target="_blank" rel="noreferrer">
                  Open
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
      {editing && <EditEventModal event={editing} onClose={() => setEditing(null)} />}
    </>
  )
}