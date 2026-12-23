import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import * as followUpService from "../services/followUpService";
import * as leadService from "../services/leadService";
import { formatDateTime, toDateTimeLocalValue } from "../utils/formatDate";
import {
  validateDateTime,
  validateRequiredText,
  mapServerErrors,
} from "../utils/validators";
import StatusBadge from "../components/common/StatusBadge";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Select from "../components/common/Select";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";

const TABS = [
  { key: "today", label: "Today", icon: "bi-calendar-event" },
  { key: "overdue", label: "Overdue", icon: "bi-exclamation-circle" },
  { key: "upcoming", label: "Upcoming", icon: "bi-calendar-range" },
  { key: "completed", label: "Completed", icon: "bi-check2-circle" },
  { key: "all", label: "All", icon: "bi-list-ul" },
];

function FollowUps() {
  const [activeTab, setActiveTab] = useState("today");
  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({
    today: 0,
    overdue: 0,
    upcoming: 0,
    completed: 0,
  });
  const [activeLeads, setActiveLeads] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  // Schedule / Edit modal state
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [editingFollowUp, setEditingFollowUp] = useState(null);
  const [formLead, setFormLead] = useState("");
  const [formScheduledAt, setFormScheduledAt] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formFieldErrors, setFormFieldErrors] = useState({});

  // Cancel confirmation
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  const loadFollowUps = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const allData = await followUpService.getFollowUps();
      const nextCounts = { today: 0, overdue: 0, upcoming: 0, completed: 0 };

      for (const f of allData) {
        if (f.status === "COMPLETED") nextCounts.completed += 1;
        else if (f.status === "SCHEDULED" && f.bucket) {
          nextCounts[f.bucket] += 1;
        }
      }
      setCounts(nextCounts);

      if (activeTab === "all") {
        setItems(allData);
      } else if (activeTab === "completed") {
        setItems(allData.filter((f) => f.status === "COMPLETED"));
      } else {
        setItems(
          allData.filter(
            (f) => f.status === "SCHEDULED" && f.bucket === activeTab
          )
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadFollowUps();
  }, [loadFollowUps]);

  const openScheduleModal = async () => {
    setFormError("");
    setFormFieldErrors({});
    setEditingFollowUp(null);
    setFormLead("");
    setFormScheduledAt("");
    setFormDescription("");
    setShowScheduleModal(true);

    try {
      const { leads } = await leadService.getLeads({ limit: 100, page: 1 });
      setActiveLeads(leads);
    } catch {
      setFormError("Unable to load leads for selection.");
    }
  };

  const openEditModal = (followUp) => {
    setFormError("");
    setFormFieldErrors({});
    setEditingFollowUp(followUp);
    setFormLead(followUp.lead?._id || "");
    setFormScheduledAt(toDateTimeLocalValue(followUp.scheduledAt));
    setFormDescription(followUp.description || "");
    setShowScheduleModal(true);
  };

  const handleSaveFollowUp = async (e) => {
    e.preventDefault();
    setFormError("");

    const nextErrors = {};
    if (!editingFollowUp && !formLead) {
      nextErrors.lead = "Please select a lead";
    }
    const dateErr = validateDateTime(formScheduledAt, {
      required: true,
      label: "Date & time",
    });
    const descErr = validateRequiredText(formDescription, {
      label: "Description",
      min: 1,
      max: 500,
    });
    if (dateErr) nextErrors.scheduledAt = dateErr;
    if (descErr) nextErrors.description = descErr;

    if (Object.keys(nextErrors).length > 0) {
      setFormFieldErrors(nextErrors);
      return;
    }

    setFormFieldErrors({});
    setSaving(true);
    try {
      if (editingFollowUp) {
        await followUpService.updateFollowUp(editingFollowUp._id, {
          scheduledAt: new Date(formScheduledAt).toISOString(),
          description: formDescription.trim(),
        });
        setNotice("Follow-up updated successfully.");
      } else {
        await followUpService.createFollowUp({
          lead: formLead,
          scheduledAt: new Date(formScheduledAt).toISOString(),
          description: formDescription.trim(),
        });
        setNotice("Follow-up scheduled successfully.");
      }
      setShowScheduleModal(false);
      await loadFollowUps();
    } catch (err) {
      setFormFieldErrors(mapServerErrors(err.errors));
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (id) => {
    setBusyId(id);
    setError("");
    try {
      await followUpService.completeFollowUp(id);
      setNotice("Follow-up marked as completed.");
      await loadFollowUps();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    setCancelLoading(true);
    setError("");
    try {
      await followUpService.updateFollowUp(cancelTarget._id, {
        status: "CANCELLED",
      });
      setNotice("Follow-up cancelled.");
      setCancelTarget(null);
      await loadFollowUps();
    } catch (err) {
      setError(err.message);
      setCancelTarget(null);
    } finally {
      setCancelLoading(false);
    }
  };

  const leadOptions = activeLeads.map((l) => ({
    value: l._id,
    label: `${l.contactName}${l.company ? ` (${l.company})` : ""}`,
  }));

  return (
    <div className="d-flex flex-column gap-3">
      {notice && (
        <div
          className="alert border-0 rounded-3 d-flex align-items-center justify-content-between mb-0"
          style={{
            backgroundColor: "var(--crm-light-green)",
            color: "var(--crm-dark-green)",
          }}
        >
          <span>
            <i className="bi bi-check-circle-fill me-2" />
            {notice}
          </span>
          <button
            type="button"
            className="btn-close btn-sm"
            onClick={() => setNotice("")}
            aria-label="Close"
          />
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError("")} />

      {/* Tabs + Schedule CTA */}
      <div className="crm-card p-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex flex-wrap gap-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = tab.key !== "all" ? counts[tab.key] : null;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2 ${
                  isActive ? "btn-crm-primary" : "btn-crm-outline"
                }`}
              >
                <i className={`bi ${tab.icon}`} />
                <span>{tab.label}</span>
                {count !== null && (
                  <span
                    className="badge rounded-pill"
                    style={{
                      backgroundColor: isActive
                        ? "rgba(255,255,255,0.22)"
                        : "var(--crm-neutral-bg)",
                      color: isActive ? "#ffffff" : "var(--crm-text-secondary)",
                    }}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <Button
          size="sm"
          icon="bi-calendar-plus"
          className="px-3 py-2"
          onClick={openScheduleModal}
        >
          Schedule Follow-up
        </Button>
      </div>

      {/* Follow-up List */}
      <div className="crm-card overflow-hidden">
        {loading ? (
          <Loader message="Loading follow-ups..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon="bi-calendar-check"
            title={`No ${activeTab} follow-ups`}
            message="Schedule follow-ups to keep every deal moving forward."
            action={
              <Button
                size="sm"
                icon="bi-calendar-plus"
                onClick={openScheduleModal}
              >
                Schedule Follow-up
              </Button>
            }
          />
        ) : (
          <div className="d-flex flex-column">
            {items.map((item) => {
              const phone = item.lead?.phone || "";
              const waDigits = phone.replace(/\D/g, "");
              return (
                <div
                  key={item._id}
                  className="p-3 p-sm-4 border-bottom d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
                >
                  <div className="min-w-0 flex-grow-1">
                    <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                      <Link
                        to={`/leads/${item.lead?._id}`}
                        className="fw-bold"
                        style={{ color: "var(--crm-dark-green)" }}
                      >
                        {item.lead?.contactName || "Unknown Lead"}
                      </Link>
                      {item.lead?.company && (
                        <span className="small text-crm-muted">
                          · {item.lead.company}
                        </span>
                      )}
                      {item.status === "SCHEDULED" && item.bucket ? (
                        <StatusBadge type="bucket" value={item.bucket} />
                      ) : (
                        <StatusBadge
                          type="followUpStatus"
                          value={item.status}
                        />
                      )}
                    </div>

                    <div className="mb-1" style={{ fontSize: "0.93rem" }}>
                      {item.description}
                    </div>

                    <div className="d-flex flex-wrap gap-3 small text-crm-muted">
                      <span>
                        <i className="bi bi-clock me-1" />
                        {formatDateTime(item.scheduledAt)}
                      </span>
                      {item.lead?.owner?.name && (
                        <span>
                          <i className="bi bi-person me-1" />
                          {item.lead.owner.name}
                        </span>
                      )}
                      {item.completedAt && (
                        <span>
                          <i className="bi bi-check2-all me-1" />
                          Completed {formatDateTime(item.completedAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-1 flex-shrink-0">
                    {phone && (
                      <a
                        href={`tel:${phone}`}
                        className="btn btn-sm btn-crm-outline px-2 py-1"
                        title="Call lead"
                      >
                        <i className="bi bi-telephone" />
                      </a>
                    )}
                    {waDigits && (
                      <a
                        href={`https://wa.me/${waDigits}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-sm btn-crm-outline px-2 py-1"
                        title="WhatsApp lead"
                      >
                        <i className="bi bi-whatsapp" />
                      </a>
                    )}
                    {item.status === "SCHEDULED" && (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-crm-outline px-2 py-1"
                          onClick={() => openEditModal(item)}
                          title="Edit follow-up"
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-crm-outline px-2 py-1 text-danger"
                          onClick={() => setCancelTarget(item)}
                          title="Cancel follow-up"
                        >
                          <i className="bi bi-x-lg" />
                        </button>
                        <Button
                          size="sm"
                          loading={busyId === item._id}
                          icon="bi-check-lg"
                          onClick={() => handleComplete(item._id)}
                        >
                          Complete
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Schedule / Edit Modal */}
      {showScheduleModal && (
        <Modal
          isOpen={showScheduleModal}
          title={editingFollowUp ? "Edit Follow-up" : "Schedule Follow-up"}
          subtitle={
            editingFollowUp
              ? `For ${editingFollowUp.lead?.contactName || "Lead"}`
              : "Assign a date, time, and purpose for the next call"
          }
          onClose={() => !saving && setShowScheduleModal(false)}
        >
          <form onSubmit={handleSaveFollowUp} noValidate>
            <ErrorMessage
              message={formError}
              onDismiss={() => setFormError("")}
            />

            {!editingFollowUp && (
              <Select
                name="lead"
                label="Lead"
                value={formLead}
                onChange={(e) => {
                  setFormLead(e.target.value);
                  if (formFieldErrors.lead) {
                    setFormFieldErrors((p) => ({ ...p, lead: "" }));
                  }
                }}
                options={leadOptions}
                placeholder="Select an active lead"
                error={formFieldErrors.lead}
                required
              />
            )}

            <Input
              name="scheduledAt"
              type="datetime-local"
              label="Date & Time"
              value={formScheduledAt}
              onChange={(e) => {
                setFormScheduledAt(e.target.value);
                if (formFieldErrors.scheduledAt) {
                  setFormFieldErrors((p) => ({ ...p, scheduledAt: "" }));
                }
              }}
              onBlur={() =>
                setFormFieldErrors((p) => ({
                  ...p,
                  scheduledAt: validateDateTime(formScheduledAt, {
                    required: true,
                    label: "Date & time",
                  }),
                }))
              }
              error={formFieldErrors.scheduledAt}
              required
            />

            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label htmlFor="fu-desc" className="form-label mb-0">
                  Description <span className="text-danger">*</span>
                </label>
                <span className="small text-crm-muted">
                  {formDescription.length} / 500
                </span>
              </div>
              <textarea
                id="fu-desc"
                rows={3}
                maxLength={500}
                className={`form-control ${
                  formFieldErrors.description ? "is-invalid" : ""
                }`}
                placeholder="e.g., Confirm pricing proposal and timeline"
                value={formDescription}
                onChange={(e) => {
                  setFormDescription(e.target.value);
                  if (formFieldErrors.description) {
                    setFormFieldErrors((p) => ({ ...p, description: "" }));
                  }
                }}
                onBlur={() =>
                  setFormFieldErrors((p) => ({
                    ...p,
                    description: validateRequiredText(formDescription, {
                      label: "Description",
                      min: 1,
                      max: 500,
                    }),
                  }))
                }
              />
              {formFieldErrors.description && (
                <div className="invalid-feedback d-block mt-1">
                  {formFieldErrors.description}
                </div>
              )}
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <Button
                variant="outline"
                onClick={() => setShowScheduleModal(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" loading={saving} icon="bi-calendar-check">
                {editingFollowUp ? "Update Follow-up" : "Schedule Follow-up"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Cancel Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel Follow-up"
        message={`Cancel the scheduled follow-up for "${
          cancelTarget?.lead?.contactName || "this lead"
        }"?`}
        confirmLabel="Cancel Follow-up"
        loading={cancelLoading}
        onConfirm={handleCancelConfirm}
        onCancel={() => !cancelLoading && setCancelTarget(null)}
      />
    </div>
  );
}

export default FollowUps;
