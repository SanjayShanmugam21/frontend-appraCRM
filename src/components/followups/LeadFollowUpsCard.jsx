import { useState } from "react";
import { validateDateTime, validateRequiredText } from "../../utils/validators";
import { formatDateTime } from "../../utils/formatDate";
import Button from "../common/Button";
import Input from "../common/Input";
import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";
import ErrorMessage from "../common/ErrorMessage";

const MAX_DESCRIPTION_LENGTH = 500;

function LeadFollowUpsCard({
  followUps = [],
  isArchived = false,
  onCreate,
  onComplete,
  onCancel,
}) {
  const [showForm, setShowForm] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const nextErrors = {};
    const dateErr = validateDateTime(scheduledAt, {
      required: true,
      label: "Date & time",
    });
    const descErr = validateRequiredText(description, {
      label: "Description",
      min: 1,
      max: MAX_DESCRIPTION_LENGTH,
    });
    if (dateErr) nextErrors.scheduledAt = dateErr;
    if (descErr) nextErrors.description = descErr;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await onCreate({
        scheduledAt: new Date(scheduledAt).toISOString(),
        description: description.trim(),
      });
      setScheduledAt("");
      setDescription("");
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAction = async (id, action) => {
    setBusyId(id);
    setError("");
    try {
      if (action === "complete") await onComplete(id);
      else await onCancel(id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="crm-card p-3 p-sm-4">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <h2 className="h6 fw-bold mb-0">Follow-ups</h2>
          <span className="crm-badge crm-badge-neutral">
            {followUps.length}
          </span>
        </div>
        {!isArchived && (
          <Button
            size="sm"
            variant={showForm ? "outline" : "primary"}
            icon={showForm ? "bi-x-lg" : "bi-calendar-plus"}
            onClick={() => {
              setShowForm((prev) => !prev);
              setFieldErrors({});
              setError("");
            }}
          >
            {showForm ? "Cancel" : "Schedule"}
          </Button>
        )}
      </div>

      <ErrorMessage message={error} onDismiss={() => setError("")} />

      {showForm && !isArchived && (
        <form
          onSubmit={handleSubmit}
          className="p-3 rounded-3 mb-3"
          style={{
            backgroundColor: "var(--crm-bg)",
            border: "1px solid var(--crm-border)",
          }}
          noValidate
        >
          <div className="row g-2">
            <div className="col-12 col-sm-5">
              <Input
                name="scheduledAt"
                type="datetime-local"
                label="Date & Time"
                value={scheduledAt}
                onChange={(e) => {
                  setScheduledAt(e.target.value);
                  if (fieldErrors.scheduledAt) {
                    setFieldErrors((p) => ({ ...p, scheduledAt: "" }));
                  }
                }}
                onBlur={() =>
                  setFieldErrors((p) => ({
                    ...p,
                    scheduledAt: validateDateTime(scheduledAt, {
                      required: true,
                      label: "Date & time",
                    }),
                  }))
                }
                error={fieldErrors.scheduledAt}
                className="mb-2"
                required
              />
            </div>
            <div className="col-12 col-sm-7">
              <Input
                name="description"
                label="Purpose / Note"
                placeholder="e.g., Send revised pricing quote"
                maxLength={MAX_DESCRIPTION_LENGTH}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (fieldErrors.description) {
                    setFieldErrors((p) => ({ ...p, description: "" }));
                  }
                }}
                onBlur={() =>
                  setFieldErrors((p) => ({
                    ...p,
                    description: validateRequiredText(description, {
                      label: "Description",
                      min: 1,
                      max: MAX_DESCRIPTION_LENGTH,
                    }),
                  }))
                }
                error={fieldErrors.description}
                helperText={`${description.length} / ${MAX_DESCRIPTION_LENGTH}`}
                className="mb-2"
                required
              />
            </div>
          </div>
          <div className="d-flex justify-content-end mt-1">
            <Button type="submit" size="sm" loading={submitting}>
              Save Follow-up
            </Button>
          </div>
        </form>
      )}

      {followUps.length === 0 ? (
        <EmptyState
          icon="bi-calendar-check"
          title="No follow-ups scheduled"
          message="Schedule calls or meetings so no enquiry slips through the cracks."
        />
      ) : (
        <div className="d-flex flex-column gap-2">
          {followUps.map((item) => (
            <div
              key={item._id}
              className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 p-3 rounded-3 border"
            >
              <div className="min-w-0">
                <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                  <span className="fw-medium small">{item.description}</span>
                  {item.status === "SCHEDULED" && item.bucket ? (
                    <StatusBadge type="bucket" value={item.bucket} />
                  ) : (
                    <StatusBadge type="followUpStatus" value={item.status} />
                  )}
                </div>
                <div className="small text-crm-muted">
                  <i className="bi bi-clock me-1" />
                  {formatDateTime(item.scheduledAt)}
                  {item.completedAt && (
                    <span className="ms-2">
                      · Completed {formatDateTime(item.completedAt)}
                    </span>
                  )}
                </div>
              </div>

              {item.status === "SCHEDULED" && !isArchived && (
                <div className="d-flex gap-1 flex-shrink-0">
                  <button
                    type="button"
                    className="btn btn-sm btn-crm-primary px-2 py-1"
                    disabled={busyId === item._id}
                    onClick={() => handleAction(item._id, "complete")}
                    title="Mark completed"
                  >
                    <i className="bi bi-check-lg" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-crm-outline px-2 py-1 text-danger"
                    disabled={busyId === item._id}
                    onClick={() => handleAction(item._id, "cancel")}
                    title="Cancel follow-up"
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default LeadFollowUpsCard;
