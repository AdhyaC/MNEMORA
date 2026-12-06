import { useActions } from '../context/ActionContext'
import { Pill } from './Ui'
import { formatWhen } from '../utils/format'
import { msg } from '../services/requests'

const TONE = { overdue: 'bad', today: 'warn', tomorrow: 'ok', noDate: 'muted' }

export default function ReminderList({ reminders, empty = 'No pending reminders.' }) {
  const { runAction } = useActions()

  if (!reminders || !reminders.length) return <p className="muted">{empty}</p>

  return (
    <ul className="rows">
      {reminders.map((r) => (
        <li className="row-item" key={r.id || r.title}>
          <div>
            <div className="row-title">{r.title}</div>
            <div className="row-meta">
              <span>{r.due || (r.dueDate ? formatWhen(r.dueDate) : 'No due date')}</span>
              {r.bucket && <Pill tone={TONE[r.bucket] || 'muted'}>{r.bucket}</Pill>}
            </div>
          </div>
          <div className="row-actions">
            <button className="btn small" onClick={() => runAction(msg.completeReminder(r.title))}>
              Done
            </button>
            <button className="btn small danger" onClick={() => runAction(msg.deleteReminder(r.title))}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}