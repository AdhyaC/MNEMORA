export function Modal({ title, onClose, children }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        {children}
      </div>
    </div>
  )
}

export function Panel({ title, actions, children }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{title}</h2>
        <div className="panel-actions">{actions}</div>
      </div>
      {children}
    </section>
  )
}

export function Pill({ tone = 'muted', children }) {
  return <span className={`pill ${tone}`}>{children}</span>
}

export function Loading({ text = 'Loading...' }) {
  return (
    <p className="muted">
      <span className="spinner" /> {text}
    </p>
  )
}

export function ErrorBox({ text, onRetry }) {
  return (
    <div className="errorbox">
      <span>{text}</span>
      {onRetry && (
        <button className="btn small" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  )
}