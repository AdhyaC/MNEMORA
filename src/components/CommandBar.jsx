import { useState } from 'react'
import { useActions } from '../context/ActionContext'
import { Panel } from './Ui'
import ResultView from './ResultView'

const QUICK = [
  'Show me my daily briefing',
  'Summarize my inbox',
  "What's on my calendar this week?",
  'Show my reminders',
  'Show my commitments',
  'Find commitments in my emails',
]

export default function CommandBar() {
  const { runAction, busy } = useActions()
  const [text, setText] = useState('')
  const [last, setLast] = useState('')
  const [result, setResult] = useState(null)

  function run(message) {
    const m = message.trim()
    if (!m) return
    setLast(m)
    setResult(null)
    runAction(m, setResult)
  }

  function submit(ev) {
    ev.preventDefault()
    run(text)
  }

  return (
    <div>
      <form className="command" onSubmit={submit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask MNEMORA anything: emails, calendar, reminders, commitments..."
        />
        <button className="btn primary" disabled={busy}>
          Ask
        </button>
      </form>

      <div className="chips">
        {QUICK.map((q) => (
          <button
            key={q}
            type="button"
            className="chip"
            disabled={busy}
            onClick={() => {
              setText(q)
              run(q)
            }}
          >
            {q}
          </button>
        ))}
      </div>

      {busy && (
        <p className="muted small">
          <span className="spinner" /> Waiting for n8n (emails and briefings can take 10-30 seconds)...
        </p>
      )}

      {result && (
        <Panel
          title="Result"
          actions={
            <>
              <button className="btn small" disabled={busy} onClick={() => run(last)}>
                Refresh
              </button>
              <button className="btn small ghost" onClick={() => setResult(null)}>
                Clear
              </button>
            </>
          }
        >
          <ResultView data={result} onAsk={run} />
        </Panel>
      )}
    </div>
  )
}