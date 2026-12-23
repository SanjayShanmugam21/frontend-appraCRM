function ErrorMessage({ message, errors = [], onDismiss, className = "" }) {
  if (!message) return null;

  return (
    <div
      className={`alert alert-danger d-flex align-items-start gap-2 rounded-3 border-0 ${className}`.trim()}
      role="alert"
      style={{
        backgroundColor: "var(--crm-danger-bg)",
        color: "var(--crm-danger-text)",
        fontSize: "0.9rem",
      }}
    >
      <i className="bi bi-exclamation-circle-fill mt-1 flex-shrink-0" />
      <div className="flex-grow-1">
        <div className="fw-medium">{message}</div>
        {errors.length > 0 && (
          <ul className="mb-0 mt-1 ps-3 small">
            {errors.map((err, idx) => (
              <li key={`${err.field || idx}-${idx}`}>
                {err.field ? <strong>{err.field}: </strong> : null}
                {err.message}
              </li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="btn-close btn-sm"
          onClick={onDismiss}
          aria-label="Close alert"
        />
      )}
    </div>
  );
}

export default ErrorMessage;
