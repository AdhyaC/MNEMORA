import { useState } from 'react'
import { useActions } from '../context/ActionContext'
import useMessage, { AUTO_LOAD } from '../hooks/useMessage'
import { msg } from '../services/requests'
import { Panel, Loading, ErrorBox } from './Ui'
import CommitmentList from './CommitmentList'

const EMPTY = { title: '', description: '', deadline: '', person: '' }

export default function CommitmentsPanel() {
  const { versions, runAction } = useActions()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)

  const { data, loading, error, reload } = useMessage(msg.commitments, versions.commitments)
  const changed = !AUTO_LOAD && versions.commitments > 0
  const set = (key) => (ev) => setForm({ ...form, [key]: ev.target.value })

  function submit(ev) {
    ev.preventDefault()
    if (!form.title.trim()) return
    runAction(msg.createCommitment(form), () => {
      setForm(EMPTY)
      setShowForm(false)
    })
  }

  return (
    <Panel
      title="Commitments"
      actions={
        <>
          <button className="btn small primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Close' : '+ Add'}
          </button>
          <button className="btn small" onClick={reload} disabled={loading}>
            Refresh
          </button>
        </>
      }
    >
      {showForm && (
        <form className="form" onSubmit={submit}>
          <label className="wide">
            What is the commitment?
            <input value={form.title} onChange={set('title')} placeholder="e.g. Submit project report" required />
          </label>
          <label className="wide">
            Details (optional)
            <input value={form.description} onChange={set('description')} />
          </label>
          <label>
            Deadline (optional)
            <input type="date" value={form.deadline} onChange={set('deadline')} />
          </label>
          <label>
            Owed by (empty = you)
            <input value={form.person} onChange={set('person')} placeholder="Person" />
          </label>
          <div className="form-actions">
            <button className="btn primary">Track it</button>
          </div>
        </form>
      )}

      {!data && !loading && !error && <p className="muted">Press Refresh to load your commitments.</p>}
      {changed && <p className="muted small">You changed something. Press Refresh to update this list.</p>}
      {data && <p className="muted small">{data.message}</p>}
      {loading && !data && <Loading text="Loading commitments..." />}
      {error && <ErrorBox text={error} onRetry={reload} />}
      {data && <CommitmentList commitments={data.commitments} empty="Nothing here yet." />}
    </Panel>
  )
}