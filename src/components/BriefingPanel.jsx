import { useActions } from '../context/ActionContext'
import useMessage, { AUTO_LOAD } from '../hooks/useMessage'
import { msg } from '../services/requests'
import { Panel, Loading, ErrorBox, Pill } from './Ui'
import EventList from './EventList'
import ReminderList from './ReminderList'

const URGENCY = { high: 'bad', medium: 'warn', low: 'muted' }

export function BriefingView({ data }) {
  const reminders = Object.entries(data.reminders || {}).flatMap(([bucket, list]) =>
    (list || []).map((r) => ({ ...r, bucket }))
  )
  const counts = data.counts || {}

  return (
    <div>
      <h3 className="headline">{data.headline}</h3>
      <p>{data.summary}</p>

      {data.warnings && data.warnings.length > 0 && (
        <ul className="warnings">
          {data.warnings.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      )}

      <div className="stats">
        <div className="stat">
          <strong>{counts.eventsToday ?? 0}</strong>
          <span>Events today</span>
        </div>
        <div className="stat">
          <strong>{(counts.remindersToday ?? 0) + (counts.remindersOverdue ?? 0)}</strong>
          <span>Reminders due or overdue</span>
        </div>
        <div className="stat">
          <strong>{counts.needsReply ?? 0}</strong>
          <span>Emails to reply to</span>
        </div>
      </div>

      <h4>Priorities</h4>
      {data.priorities && data.priorities.length ? (
        <ul className="rows">
          {data.priorities.map((p, i) => (
            <li className="row-item" key={i}>
              <div>
                <div className="row-title">{p.title}</div>
                <div className="muted small">{p.reason}</div>
                {p.suggestedAction && <div className="small">→ {p.suggestedAction}</div>}
              </div>
              <Pill tone={URGENCY[p.urgency] || 'muted'}>{p.urgency}</Pill>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Nothing urgent.</p>
      )}

      <h4>Events (today and tomorrow)</h4>
      <EventList events={data.events} empty="No events today or tomorrow." />

      <h4>Reminders</h4>
      <ReminderList reminders={reminders} empty="No pending reminders." />

      <h4>Important emails</h4>
      {data.emails && data.emails.important && data.emails.important.length ? (
        <ul className="rows">
          {data.emails.important.map((m) => (
            <li className="row-item" key={m.id}>
              <div>
                <div className="row-title">{m.subject}</div>
                <div className="row-meta">
                  <span>{m.from}</span>
                  {m.needsReply && <Pill tone="warn">needs reply</Pill>}
                  {m.hasDraftReply && <Pill tone="ok">draft ready</Pill>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No important emails.</p>
      )}
    </div>
  )
}

export default function BriefingPanel() {
  const { versions } = useActions()
  const { data, loading, error, reload } = useMessage(msg.briefing, versions.events + versions.reminders)
  const changed = !AUTO_LOAD && versions.events + versions.reminders > 0

  return (
    <Panel
      title="Daily briefing"
      actions={
        <button className="btn small" onClick={reload} disabled={loading}>
          Refresh
        </button>
      }
    >
      {!data && !loading && !error && <p className="muted">Press Refresh to build your briefing.</p>}
      {changed && <p className="muted small">You changed something. Press Refresh to update this briefing.</p>}
      {loading && !data && <Loading text="Building your briefing..." />}
      {loading && data && <p className="muted small">Refreshing...</p>}
      {error && <ErrorBox text={error} onRetry={reload} />}
      {data && <BriefingView data={data} />}
    </Panel>
  )
}