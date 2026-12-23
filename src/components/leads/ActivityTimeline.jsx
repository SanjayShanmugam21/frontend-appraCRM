import EmptyState from "../common/EmptyState";
import { ACTIVITY_LABELS } from "../../utils/constants";
import { formatDateTime } from "../../utils/formatDate";

const ACTIVITY_ICON_MAP = {
  LEAD_CREATED: { icon: "bi-plus-circle", bg: "var(--crm-light-green)", color: "var(--crm-dark-green)" },
  LEAD_UPDATED: { icon: "bi-pencil", bg: "var(--crm-neutral-bg)", color: "var(--crm-text-secondary)" },
  OWNER_CHANGED: { icon: "bi-person-check", bg: "var(--crm-info-bg)", color: "var(--crm-info-text)" },
  STAGE_CHANGED: { icon: "bi-arrow-left-right", bg: "var(--crm-warning-bg)", color: "var(--crm-warning-text)" },
  LEAD_ARCHIVED: { icon: "bi-archive", bg: "var(--crm-danger-bg)", color: "var(--crm-danger-text)" },
  NOTE_ADDED: { icon: "bi-journal-text", bg: "var(--crm-light-green)", color: "var(--crm-dark-green)" },
  FOLLOW_UP_CREATED: { icon: "bi-calendar-plus", bg: "var(--crm-info-bg)", color: "var(--crm-info-text)" },
  FOLLOW_UP_UPDATED: { icon: "bi-calendar-event", bg: "var(--crm-neutral-bg)", color: "var(--crm-text-secondary)" },
  FOLLOW_UP_COMPLETED: { icon: "bi-calendar-check", bg: "var(--crm-success-bg)", color: "var(--crm-success-text)" },
  FOLLOW_UP_CANCELLED: { icon: "bi-calendar-x", bg: "var(--crm-danger-bg)", color: "var(--crm-danger-text)" },
};

function ActivityTimeline({ activities = [] }) {
  return (
    <section className="crm-card p-3 p-sm-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center gap-2">
          <h2 className="h6 fw-bold mb-0">Activity Timeline</h2>
          <span className="crm-badge crm-badge-neutral">
            {activities.length}
          </span>
        </div>
      </div>

      {activities.length === 0 ? (
        <EmptyState
          icon="bi-clock-history"
          title="No activities recorded"
          message="Changes to this lead will appear here automatically."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {activities.map((activity, idx) => {
            const style = ACTIVITY_ICON_MAP[activity.activityType] || {
              icon: "bi-activity",
              bg: "var(--crm-neutral-bg)",
              color: "var(--crm-text-secondary)",
            };

            return (
              <div
                key={activity._id}
                className="d-flex gap-3 position-relative"
              >
                <div className="d-flex flex-column align-items-center flex-shrink-0">
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{
                      width: "32px",
                      height: "32px",
                      backgroundColor: style.bg,
                      color: style.color,
                      fontSize: "0.85rem",
                    }}
                  >
                    <i className={`bi ${style.icon}`} aria-hidden="true" />
                  </span>
                  {idx < activities.length - 1 && (
                    <span
                      className="flex-grow-1 mt-1"
                      style={{
                        width: "1px",
                        backgroundColor: "var(--crm-border)",
                        minHeight: "16px",
                      }}
                    />
                  )}
                </div>

                <div className="pb-2 min-w-0 flex-grow-1">
                  <div className="fw-semibold small mb-1">
                    {ACTIVITY_LABELS[activity.activityType] ||
                      activity.activityType}
                  </div>
                  <div className="small text-crm-secondary mb-1">
                    {activity.description}
                  </div>
                  <div className="small text-crm-muted">
                    {activity.createdBy?.name || "Admin"} ·{" "}
                    {formatDateTime(activity.createdAt)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default ActivityTimeline;
