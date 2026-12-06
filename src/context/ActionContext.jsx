import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { sendMessage } from '../services/api'
import { formatWhen, responseError, topicOf } from '../utils/format'
import { Modal } from '../components/Ui'

const ActionContext = createContext(null)

export function useActions() {
  return useContext(ActionContext)
}

function describe(data) {
  const rows = []
  const walk = (obj, prefix) => {
    Object.entries(obj || {}).forEach(([key, value]) => {
      if (value && typeof value === 'object') {
        walk(value, key + ' ')
      } else if (value !== null && value !== undefined && value !== '' && key !== 'id' && key !== 'status') {
        const text = /^\d{4}-\d{2}-\d{2}/.test(String(value)) ? formatWhen(String(value)) : String(value)
        rows.push([prefix + key, text])
      }
    })
  }
  walk(data, '')
  return rows
}

export function ActionProvider({ children }) {
  const [versions, setVersions] = useState({ commitments: 0, events: 0, reminders: 0 })
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const [pending, setPending] = useState(null)

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 7000)
    return () => clearTimeout(t)
  }, [notice])

  const finish = useCallback((res, onDone) => {
    const err = responseError(res)
    if (err) {
      setNotice({ type: 'error', text: err })
      return
    }
    const topic = topicOf(res)
    if (topic) {
      setNotice({ type: 'ok', text: res.message || 'Done.' })
      setVersions((v) => ({ ...v, [topic]: v[topic] + 1 }))
    }
    if (onDone) onDone(res)
  }, [])

  const runAction = useCallback(
    async (message, onDone) => {
      setBusy(true)
      setNotice(null)
      try {
        const res = await sendMessage(message)
        if (res.requiresApproval) setPending({ message, res, onDone })
        else finish(res, onDone)
      } catch (e) {
        setNotice({ type: 'error', text: e.message })
      } finally {
        setBusy(false)
      }
    },
    [finish]
  )

  async function approve() {
    const { message, onDone } = pending
    setPending(null)
    setBusy(true)
    try {
      const res = await sendMessage(message, true)
      finish(res, onDone)
    } catch (e) {
      setNotice({ type: 'error', text: e.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <ActionContext.Provider value={{ runAction, versions, busy }}>
      {children}

      {busy && <div className="busy">Working...</div>}

      {notice && (
        <div className={`toast ${notice.type === 'error' ? 'error' : ''}`}>
          <span>{notice.text}</span>
          <button onClick={() => setNotice(null)}>×</button>
        </div>
      )}

      {pending && (
        <Modal title="Please confirm" onClose={() => setPending(null)}>
          <p>{pending.res.message}</p>
          <dl className="proposal">
            {describe(pending.res.data).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="modal-actions">
            <button className="btn ghost" onClick={() => setPending(null)}>
              Cancel
            </button>
            <button className="btn primary" onClick={approve}>
              Approve
            </button>
          </div>
        </Modal>
      )}
    </ActionContext.Provider>
  )
}