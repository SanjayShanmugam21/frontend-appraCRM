function EmptyState({
  icon = "bi-inbox",
  title = "No records found",
  message = "There is nothing to display here yet.",
  action = null,
}) {
  return (
    <div className="text-center py-4 px-3">
      <div
        className="rounded-circle d-inline-flex align-items-center justify-content-center mb-2"
        style={{
          width: "46px",
          height: "46px",
          backgroundColor: "var(--crm-neutral-bg)",
          color: "var(--crm-text-muted)",
        }}
      >
        <i className={`bi ${icon} fs-5`} aria-hidden="true" />
      </div>
      <h3 className="h6 fw-semibold mb-1">{title}</h3>
      <p className="text-crm-secondary small mb-0 mx-auto" style={{ maxWidth: "340px" }}>
        {message}
      </p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export default EmptyState;
