import { useState } from 'react'
import { useActions } from '../context/ActionContext'
import { msg } from '../services/requests'

const EMPTY_EVENT = { title: '', date: '', start: '', end: '' }
const EMPTY_REMINDER = { title: '', date: '', time: '' }

export function NewEventForm() {
  const { runAction } = useActions()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_EVENT)
  const set = (key) => (ev) => setForm({ ...form, [key]: ev.target.value })

  function submit(ev) {
    ev.preventDefault()
    runAction(msg.createEvent(form), () => {
      setForm(EMPTY_EVENT)
      setOpen(false)
    })
  }

  if (!open) {
    return (
      <button className="btn small primary" onClick={() => setOpen(true)}>
        + New event
      </button>
    )
  }

  return (
    <form className="form" onSubmit={submit}>
      <label className="wide">
        Title
        <input value={form.title} onChange={set('title')} required />
      </label>
      <label>
        Date
        <input type="date" value={form.date} onChange={set('date')} required />
      </label>
      <label>
        Start
        <input type="time" value={form.start} onChange={set('start')} required />
      </label>
      <label>
        End (optional, default 1 hour)
        <input type="time" value={form.end} onChange={set('end')} />
      </label>
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
          Cancel
        </button>
        <button className="btn primary">Review and add</button>
      </div>
    </form>
  )
}

export function NewReminderForm() {
  const { runAction } = useActions()
  const [form, setForm] = useState(EMPTY_REMINDER)
  const set = (key) => (ev) => setForm({ ...form, [key]: ev.target.value })

  function submit(ev) {
    ev.preventDefault()
    if (!form.title.trim()) return
    runAction(msg.createReminder(form), () => setForm(EMPTY_REMINDER))
  }

  return (
    <form className="form" onSubmit={submit}>
      <label className="wide">
        Remind me to...
        <input value={form.title} onChange={set('title')} placeholder="e.g. call the bank" required />
      </label>
      <label>
        Date (optional)
        <input type="date" value={form.date} onChange={set('date')} />
      </label>
      <label>
        Time (optional)
        <input type="time" value={form.time} onChange={set('time')} />
      </label>
      <div className="form-actions">
        <button className="btn primary">Add reminder</button>
      </div>
    </form>
  )
}