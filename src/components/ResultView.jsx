import { BriefingView } from './BriefingPanel'
import { EmailResult, EmailTools } from './EmailsPanel'
import EventList from './EventList'
import ReminderList from './ReminderList'
import CommitmentList from './CommitmentList'
import { NewEventForm, NewReminderForm } from './Forms'
import { msg } from '../services/requests'

export default function ResultView({ data, onAsk }) {
  if (!data) return null

  if (data.type === 'daily_briefing') return <BriefingView data={data} />

  const events = data.data && Array.isArray(data.data.events) ? data.data.events : null
  const reminders = data.data && Array.isArray(data.data.reminders) ? data.data.reminders : null
  const isEmail = data.briefing !== undefined && !data.type

  return (
    <div>
      {isEmail ? (
        <>
          <EmailResult
            data={data}
            onDraftReply={(m) => onAsk(msg.draftReply({ who: m.sender, subject: m.subject }))}
          />
          <h4>Search emails or draft a reply</h4>
          <EmailTools onAsk={onAsk} />
        </>
      ) : (
        data.message && <p className="lead">{data.message}</p>
      )}

      {events && (
        <>
          <NewEventForm />
          <EventList events={events} empty="No events found." />
        </>
      )}

      {reminders && (
        <>
          <NewReminderForm />
          <ReminderList reminders={reminders} />
        </>
      )}

      {data.commitments && <CommitmentList commitments={data.commitments} empty="No commitments." />}

      <details>
        <summary>Raw response</summary>
        <pre>{JSON.stringify(data, null, 2)}</pre>
      </details>
    </div>
  )
}