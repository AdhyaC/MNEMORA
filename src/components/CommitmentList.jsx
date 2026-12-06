import { useState } from 'react'
import { useActions } from '../context/ActionContext'
import { Modal, Pill } from './Ui'
import { formatWhen } from '../utils/format'
import { msg } from '../services/requests'

const TONE = { overdue: 'bad', due_today: 'warn', due_soon: 'warn', upcoming: 'ok', no_deadline: 'muted' }

function dueText(c) {
  if (!c.deadline) return 'No deadline'
  const d = c.daysUntilDeadline
  if (d === undefined || d === null) return `Due ${formatWhen(String(c.deadline).slice(0, 10))}`
  if (d < 0) return `${-d} day(s) overdue`
  if (d === 0) return 'Due today'
  return `Due ${formatWhen(c.deadline)} (in ${d}d)`
}

function EditCommitmentModal({ commitment, onClose }) {
  const { runAction } = useActions()
  const original = {
    description: commitment.description || '',
    deadline: String(commitment.deadline || '').slice(0, 10),
    person: commitment.person || '',
  }
  const [form, setForm] = useState(original)
  const [err, setErr] = useState('')
  const set = (key) => (ev) => setForm({ ...form, [key]: ev.target.value })

  function submit(ev) {
    ev.preventDefault()
    const changes = {}
    Object.keys(original).forEach((k) => {
      if (form[k].trim() && form[k] !== original[k]) changes[k] = form[k].trim()
    })
    if (!Object.keys(changes).length) return setErr('Change at least one field.')
    onClose()
    runAction(msg.updateCommitment(commitment.title, changes))
  }

  return (
    <Modal title={`Edit "${commitment.title}"`} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="wide">
          Description
          <textarea rows="3" value={form.description} onChange={set('description')} />
        </label>
        <label>
          Deadline
          <input type="date" value={form.deadline} onChange={set('deadline')} />
        </label>
        <label>
          Owed by
          <input value={form.person} onChange={set('person')} placeholder="Person" />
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

export default function CommitmentList({ commitments, empty = 'No commitments.' }) {
  const { runAction } = useActions()
  const [editing, setEditing] = useState(null)

  if (!commitments || !commitments.length) return <p className="muted">{empty}</p>

  return (
    <>
      <ul className="rows">
        {commitments.map((c) => (
          <li className="row-item" key={c.id || c.title}>
            <div>
              <div className="row-title">{c.title}</div>
              {c.description && <div className="muted small">{c.description}</div>}
              <div className="row-meta">
                <Pill tone={TONE[c.urgency] || 'muted'}>{dueText(c)}</Pill>
                {c.person && <span>Owed by {c.person}</span>}
                {c.source && <span>From: {c.source}</span>}
              </div>
            </div>
            <div className="row-actions">
              <button className="btn small" onClick={() => runAction(msg.completeCommitment(c.title))}>
                Complete
              </button>
              <button className="btn small ghost" onClick={() => setEditing(c)}>
                Edit
              </button>
              <button className="btn small danger" onClick={() => runAction(msg.deleteCommitment(c.title))}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
      {editing && <EditCommitmentModal commitment={editing} onClose={() => setEditing(null)} />}
    </>
  )
}