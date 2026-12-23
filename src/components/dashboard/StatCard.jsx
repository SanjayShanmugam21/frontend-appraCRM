function StatCard({
  label,
  value,
  icon,
  subtext = "",
  highlight = false,
  tone = "default",
}) {
  const iconBg = highlight
    ? "rgba(255,255,255,0.16)"
    : tone === "warning"
    ? "var(--crm-warning-bg)"
    : tone === "danger"
    ? "var(--crm-danger-bg)"
    : "var(--crm-light-green)";

  const iconColor = highlight
    ? "#ffffff"
    : tone === "warning"
    ? "var(--crm-warning-text)"
    : tone === "danger"
    ? "var(--crm-danger-text)"
    : "var(--crm-dark-green)";

  return (
    <div
      className="crm-card h-100 p-3 p-sm-4"
      style={
        highlight
          ? {
              backgroundColor: "var(--crm-dark-green)",
              borderColor: "var(--crm-dark-green)",
              color: "#ffffff",
            }
          : undefined
      }
    >
      <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
        <span
          className="small fw-medium"
          style={{
            color: highlight
              ? "rgba(255,255,255,0.78)"
              : "var(--crm-text-secondary)",
          }}
        >
          {label}
        </span>

        {icon && (
          <span
            className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: "36px",
              height: "36px",
              backgroundColor: iconBg,
              color: iconColor,
            }}
          >
            <i className={`bi ${icon}`} aria-hidden="true" />
          </span>
        )}
      </div>

      <div
        className="fw-bold mb-1"
        style={{ fontSize: "1.65rem", letterSpacing: "-0.02em", lineHeight: 1.15 }}
      >
        {value}
      </div>

      {subtext && (
        <div
          className="small"
          style={{
            color: highlight
              ? "rgba(255,255,255,0.7)"
              : "var(--crm-text-muted)",
          }}
        >
          {subtext}
        </div>
      )}
    </div>
  );
}

export default StatCard;
