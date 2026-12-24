import { useState, useEffect, useCallback } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import * as leadService from "../services/leadService";
import * as teamService from "../services/teamService";
import * as followUpService from "../services/followUpService";
import { LEAD_STAGES, STAGE_META } from "../utils/constants";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate, formatDateTime } from "../utils/formatDate";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import StatusBadge from "../components/common/StatusBadge";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import LeadForm from "../components/leads/LeadForm";
import LeadNotesSection from "../components/notes/LeadNotesSection";
import ActivityTimeline from "../components/leads/ActivityTimeline";
import LeadFollowUpsCard from "../components/followups/LeadFollowUpsCard";

function LeadDetails() {
  const { id } = useParams();
  const location = useLocation();

  const [lead, setLead] = useState(null);
  const [notes, setNotes] = useState([]);
  const [activities, setActivities] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");

  const [stageUpdating, setStageUpdating] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  const [editFieldErrors, setEditFieldErrors] = useState([]);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [archiveLoading, setArchiveLoading] = useState(false);

  const loadLeadBundle = useCallback(
    async ({ showLoader = false } = {}) => {
      if (showLoader) setLoading(true);
      setError("");
      try {
        const [leadData, notesData, activityData, followUpData] =
          await Promise.all([
            leadService.getLeadById(id),
            leadService.getLeadNotes(id),
            leadService.getLeadActivities(id),
            followUpService.getFollowUps({ lead: id, includeArchived: "true" }),
          ]);
        setLead(leadData);
        setNotes(notesData);
        setActivities(activityData);
        setFollowUps(followUpData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    loadLeadBundle({ showLoader: true });
  }, [loadLeadBundle]);

  useEffect(() => {
    teamService
      .getTeamMembers({ activeOnly: "true" })
      .then(setTeamMembers)
      .catch(() => {});
  }, []);

  const handleStageChange = async (e) => {
    const nextStage = e.target.value;
    if (!lead || nextStage === lead.stage) return;
    setStageUpdating(true);
    setError("");
    try {
      await leadService.updateLeadStage(lead._id, nextStage);
      setNotice(`Stage updated to ${STAGE_META[nextStage]?.label || nextStage}.`);
      await loadLeadBundle();
    } catch (err) {
      setError(err.message);
    } finally {
      setStageUpdating(false);
    }
  };

  const handleEditSubmit = async (payload) => {
    setEditLoading(true);
    setEditError("");
    setEditFieldErrors([]);
    try {
      await leadService.updateLead(lead._id, payload);
      setShowEditModal(false);
      setNotice("Lead details updated successfully.");
      await loadLeadBundle();
    } catch (err) {
      setEditError(err.message);
      setEditFieldErrors(err.errors || []);
    } finally {
      setEditLoading(false);
    }
  };

  const handleArchiveConfirm = async () => {
    setArchiveLoading(true);
    setError("");
    try {
      await leadService.archiveLead(lead._id);
      setShowArchiveDialog(false);
      setNotice("Lead archived. Historical notes and activities remain readable.");
      await loadLeadBundle();
    } catch (err) {
      setError(err.message);
      setShowArchiveDialog(false);
    } finally {
      setArchiveLoading(false);
    }
  };

  const handleAddNote = async (noteText) => {
    await leadService.addLeadNote(lead._id, noteText);
    await loadLeadBundle();
  };

  const handleCreateFollowUp = async (payload) => {
    await followUpService.createFollowUp({ lead: lead._id, ...payload });
    await loadLeadBundle();
  };

  const handleCompleteFollowUp = async (followUpId) => {
    await followUpService.completeFollowUp(followUpId);
    await loadLeadBundle();
  };

  const handleCancelFollowUp = async (followUpId) => {
    await followUpService.updateFollowUp(followUpId, { status: "CANCELLED" });
    await loadLeadBundle();
  };

  if (loading) {
    return <Loader message="Loading lead details..." />;
  }

  if (!lead) {
    return (
      <div className="crm-card p-4">
        <ErrorMessage message={error || "Lead not found."} />
        <Link to="/leads" className="btn btn-crm-outline btn-sm mt-2">
          <i className="bi bi-arrow-left me-2" />
          Back to Leads
        </Link>
      </div>
    );
  }

  const waDigits = (lead.phone || "").replace(/\D/g, "");

  return (
    <div className="d-flex flex-column gap-3">
      {/* Top Back Bar */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
        <Link to="/leads" className="btn btn-crm-outline btn-sm px-3">
          <i className="bi bi-arrow-left me-2" />
          Back to Leads
        </Link>

        {!lead.isArchived && (
          <div className="d-flex gap-2">
            <Button
              variant="outline"
              size="sm"
              icon="bi-pencil"
              onClick={() => {
                setEditError("");
                setEditFieldErrors([]);
                setShowEditModal(true);
              }}
            >
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon="bi-archive"
              className="text-danger"
              onClick={() => setShowArchiveDialog(true)}
            >
              Archive
            </Button>
          </div>
        )}
      </div>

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

      {lead.isArchived && (
        <div
          className="alert border-0 rounded-3 mb-0 small"
          style={{
            backgroundColor: "var(--crm-warning-bg)",
            color: "var(--crm-warning-text)",
          }}
        >
          <i className="bi bi-archive-fill me-2" />
          This lead is archived. Modifications are disabled, but all notes,
          follow-ups, and activity history remain preserved.
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError("")} />

      {/* Header Summary Card */}
      <section className="crm-card p-3 p-sm-4">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <h2 className="h4 fw-bold mb-0">{lead.contactName}</h2>
              <StatusBadge type="stage" value={lead.stage} />
              {lead.isArchived && (
                <span className="crm-badge crm-badge-danger">Archived</span>
              )}
            </div>
            <div className="text-crm-secondary small">
              {lead.company ? `${lead.company} · ` : ""}
              Assigned to{" "}
              <strong style={{ color: "var(--crm-text)" }}>
                {lead.owner?.name || "Unassigned"}
              </strong>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {/* Communication Actions */}
            {lead.phone && (
              <a
                href={`tel:${lead.phone}`}
                className="btn btn-crm-outline btn-sm px-3"
              >
                <i className="bi bi-telephone me-1" />
                Call
              </a>
            )}
            {waDigits && (
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-crm-outline btn-sm px-3"
              >
                <i className="bi bi-whatsapp me-1" />
                WhatsApp
              </a>
            )}
            {lead.email && (
              <a
                href={`mailto:${lead.email}`}
                className="btn btn-crm-outline btn-sm px-3"
              >
                <i className="bi bi-envelope me-1" />
                Email
              </a>
            )}

            {/* Stage Selector */}
            {!lead.isArchived && (
              <select
                className="form-select form-select-sm"
                style={{ width: "auto", minWidth: "155px" }}
                value={lead.stage}
                disabled={stageUpdating}
                onChange={handleStageChange}
                aria-label="Update lead stage"
              >
                {LEAD_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    Stage: {STAGE_META[stage].label}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Key Metadata Grid */}
        <div className="row g-3 mt-2 pt-3 border-top">
          <div className="col-6 col-md-3">
            <div className="small text-crm-muted mb-1">Phone</div>
            <div className="fw-medium small">{lead.phone}</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="small text-crm-muted mb-1">Email</div>
            <div className="fw-medium small text-truncate">
              {lead.email || "—"}
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="small text-crm-muted mb-1">Expected Value</div>
            <div className="fw-bold text-crm-dark-green">
              {formatCurrency(lead.expectedValue)}
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="small text-crm-muted mb-1">Enquiry Source</div>
            <div className="fw-medium small">{lead.source || "Other"}</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="small text-crm-muted mb-1">Next Follow-up</div>
            <div className="fw-medium small">
              {formatDateTime(lead.nextFollowUp)}
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="small text-crm-muted mb-1">Created On</div>
            <div className="fw-medium small">{formatDate(lead.createdAt)}</div>
          </div>
          <div className="col-12 col-md-3">
            <div className="small text-crm-muted mb-1">Main Requirement</div>
            {lead.mainRequirement ? (
              <span className="crm-badge crm-badge-primary">
                {lead.mainRequirement}
              </span>
            ) : (
              <div className="small text-crm-muted">Not specified</div>
            )}
          </div>
          <div className="col-12 col-md-3">
            <div className="small text-crm-muted mb-1">Requirement Details</div>
            <div className="small" style={{ whiteSpace: "pre-wrap" }}>
              {lead.requirement || "No requirement details added yet."}
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Content */}
      <div className="row g-3">
        <div className="col-12 col-lg-7 d-flex flex-column gap-3">
          <LeadNotesSection
            notes={notes}
            isArchived={lead.isArchived}
            onAddNote={handleAddNote}
          />
          <LeadFollowUpsCard
            followUps={followUps}
            isArchived={lead.isArchived}
            onCreate={handleCreateFollowUp}
            onComplete={handleCompleteFollowUp}
            onCancel={handleCancelFollowUp}
          />
        </div>

        <div className="col-12 col-lg-5">
          <ActivityTimeline activities={activities} />
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <Modal
          isOpen={showEditModal}
          title="Edit Lead"
          subtitle={`Updating ${lead.contactName}`}
          size="lg"
          onClose={() => !editLoading && setShowEditModal(false)}
        >
          <LeadForm
            initialValues={lead}
            teamMembers={teamMembers}
            submitLabel="Update Lead"
            loading={editLoading}
            apiError={editError}
            apiErrors={editFieldErrors}
            onClearError={() => {
              setEditError("");
              setEditFieldErrors([]);
            }}
            onSubmit={handleEditSubmit}
            onCancel={() => setShowEditModal(false)}
          />
        </Modal>
      )}

      {/* Archive Dialog */}
      <ConfirmDialog
        isOpen={showArchiveDialog}
        title="Archive Lead"
        message={`Archive "${lead.contactName}"? It will be removed from active listings, pipeline, and dashboard calculations.`}
        confirmLabel="Archive Lead"
        loading={archiveLoading}
        onConfirm={handleArchiveConfirm}
        onCancel={() => !archiveLoading && setShowArchiveDialog(false)}
      />
    </div>
  );
}

export default LeadDetails;
