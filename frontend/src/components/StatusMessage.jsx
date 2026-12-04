export default function StatusMessage({
  type,
  title,
  message,
  onRetry,
}) {
  if (type === 'loading') {
    return (
      <div className="status-card" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p className="status-title">{title || 'Loading...'}</p>
        {message && <p className="status-text">{message}</p>}
      </div>
    );
  }

  return (
    <div className="status-card status-error" role="alert">
      <p className="status-title">{title || 'Something went wrong'}</p>
      <p className="status-text">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}

