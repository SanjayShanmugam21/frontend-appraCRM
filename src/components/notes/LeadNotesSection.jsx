import { useState } from "react";
import { validateRequiredText } from "../../utils/validators";
import { formatDateTime } from "../../utils/formatDate";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";
import ErrorMessage from "../common/ErrorMessage";

const MAX_NOTE_LENGTH = 2000;

function LeadNotesSection({ notes = [], isArchived = false, onAddNote }) {
  const [noteText, setNoteText] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationMsg = validateRequiredText(noteText, {
      label: "Note",
      min: 1,
      max: MAX_NOTE_LENGTH,
    });
    if (validationMsg) {
      setFieldError(validationMsg);
      return;
    }

    setFieldError("");
    setSubmitting(true);
    setApiError("");
    try {
      await onAddNote(noteText.trim());
      setNoteText("");
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="crm-card p-3 p-sm-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center gap-2">
          <h2 className="h6 fw-bold mb-0">Lead Notes</h2>
          <span className="crm-badge crm-badge-neutral">{notes.length}</span>
        </div>
      </div>

      {!isArchived && (
        <form onSubmit={handleSubmit} className="mb-4" noValidate>
          <ErrorMessage message={apiError} onDismiss={() => setApiError("")} />
          <textarea
            className={`form-control ${fieldError ? "is-invalid" : ""}`}
            rows={3}
            maxLength={MAX_NOTE_LENGTH}
            placeholder="Write a call summary, customer preference, or follow-up note..."
            value={noteText}
            onChange={(e) => {
              setNoteText(e.target.value);
              if (fieldError) setFieldError("");
            }}
            disabled={submitting}
          />
          <div className="d-flex justify-content-between align-items-center mt-1 mb-2">
            <div>
              {fieldError && (
                <span className="invalid-feedback d-inline">{fieldError}</span>
              )}
            </div>
            <span className="small text-crm-muted">
              {noteText.length} / {MAX_NOTE_LENGTH}
            </span>
          </div>
          <div className="d-flex justify-content-end">
            <Button
              type="submit"
              size="sm"
              loading={submitting}
              icon="bi-journal-plus"
            >
              Add Note
            </Button>
          </div>
        </form>
      )}

      {notes.length === 0 ? (
        <EmptyState
          icon="bi-journal-text"
          title="No notes yet"
          message="Keep track of every call and conversation here. Previous notes are never overwritten."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {notes.map((item) => (
            <div
              key={item._id}
              className="p-3 rounded-3"
              style={{
                backgroundColor: "var(--crm-bg)",
                border: "1px solid var(--crm-border)",
              }}
            >
              <p
                className="mb-2"
                style={{ fontSize: "0.93rem", whiteSpace: "pre-wrap" }}
              >
                {item.note}
              </p>
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 small text-crm-muted">
                <span>
                  <i className="bi bi-person me-1" />
                  {item.createdBy?.name || "Admin"}
                </span>
                <span>
                  <i className="bi bi-clock me-1" />
                  {formatDateTime(item.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default LeadNotesSection;
