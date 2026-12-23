import { STAGE_META, FOLLOW_UP_STATUS_META } from "../../utils/constants";

function StatusBadge({ type = "stage", value, labelOverride }) {
  let meta = { label: value || "—", badgeClass: "crm-badge-neutral" };

  if (type === "stage") {
    meta = STAGE_META[value] || meta;
  } else if (type === "followUpStatus") {
    meta = FOLLOW_UP_STATUS_META[value] || meta;
  } else if (type === "bucket") {
    if (value === "overdue") meta = { label: "Overdue", badgeClass: "crm-badge-danger" };
    else if (value === "today") meta = { label: "Today", badgeClass: "crm-badge-warning" };
    else if (value === "upcoming") meta = { label: "Upcoming", badgeClass: "crm-badge-info" };
  } else if (type === "active") {
    meta = value
      ? { label: "Active", badgeClass: "crm-badge-success" }
      : { label: "Inactive", badgeClass: "crm-badge-neutral" };
  }

  return (
    <span className={`crm-badge ${meta.badgeClass}`}>
      {labelOverride || meta.label}
    </span>
  );
}

export default StatusBadge;
