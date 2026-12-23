import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as leadService from "../services/leadService";
import * as teamService from "../services/teamService";
import LeadForm from "../components/leads/LeadForm";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";

function AddLead() {
  const navigate = useNavigate();

  const [teamMembers, setTeamMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [membersError, setMembersError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiErrors, setApiErrors] = useState([]);

  useEffect(() => {
    let active = true;

    const loadActiveMembers = async () => {
      setLoadingMembers(true);
      setMembersError("");
      try {
        const list = await teamService.getTeamMembers({ activeOnly: "true" });
        if (active) setTeamMembers(list);
      } catch (err) {
        if (active) setMembersError(err.message);
      } finally {
        if (active) setLoadingMembers(false);
      }
    };

    loadActiveMembers();

    return () => {
      active = false;
    };
  }, []);

  const handleCreateLead = async (payload) => {
    setSubmitting(true);
    setApiError("");
    setApiErrors([]);
    try {
      const created = await leadService.createLead(payload);
      navigate(`/leads/${created._id}`, {
        replace: true,
        state: { notice: `Lead "${created.contactName}" created successfully.` },
      });
    } catch (err) {
      setApiError(err.message);
      setApiErrors(err.errors || []);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingMembers) {
    return <Loader message="Loading active team members..." />;
  }

  return (
    <div className="mx-auto" style={{ maxWidth: "880px" }}>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <Link to="/leads" className="btn btn-crm-outline btn-sm px-3">
          <i className="bi bi-arrow-left me-2" />
          Back to Leads
        </Link>
      </div>

      <ErrorMessage
        message={membersError}
        onDismiss={() => setMembersError("")}
      />

      <div className="crm-card p-3 p-md-4 p-lg-5">
        <div className="mb-4 pb-3 border-bottom">
          <h2 className="h5 fw-bold mb-1">New Lead Enquiry</h2>
          <p className="text-crm-secondary small mb-0">
            Fields marked with <span className="text-danger">*</span> are
            required. New leads start in the <strong>New</strong> pipeline stage
            and are logged automatically in activity history.
          </p>
        </div>

        {teamMembers.length === 0 ? (
          <EmptyState
            icon="bi-person-badge"
            title="No active team members available"
            message="Every lead must be assigned to an active team member. Please add or activate a team member first."
            action={
              <Link to="/team-members" className="btn btn-crm-primary btn-sm">
                Manage Team Members
              </Link>
            }
          />
        ) : (
          <LeadForm
            teamMembers={teamMembers}
            submitLabel="Create Lead"
            loading={submitting}
            apiError={apiError}
            apiErrors={apiErrors}
            onClearError={() => {
              setApiError("");
              setApiErrors([]);
            }}
            onSubmit={handleCreateLead}
            onCancel={() => navigate("/leads")}
          />
        )}
      </div>
    </div>
  );
}

export default AddLead;
