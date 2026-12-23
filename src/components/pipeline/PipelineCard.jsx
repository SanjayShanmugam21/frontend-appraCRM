import { Link } from "react-router-dom";
import { LEAD_STAGES, STAGE_META } from "../../utils/constants";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

function PipelineCard({
  lead,
  currentStage,
  isUpdating = false,
  onStageChange,
  onDragStart,
}) {
  return (
    <div
      className="crm-pipeline-card"
      draggable={!isUpdating}
      onDragStart={(e) => onDragStart(e, lead, currentStage)}
      style={{ opacity: isUpdating ? 0.65 : 1 }}
    >
      <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
        <Link
          to={`/leads/${lead._id}`}
          className="fw-semibold text-truncate"
          style={{ color: "var(--crm-dark-green)", fontSize: "0.92rem" }}
        >
          {lead.contactName}
        </Link>
        <i
          className="bi bi-grip-vertical text-crm-muted flex-shrink-0"
          aria-hidden="true"
          title="Drag to move stage"
        />
      </div>

      {lead.company && (
        <div className="small text-crm-secondary text-truncate mb-2">
          {lead.company}
        </div>
      )}

      <div className="fw-bold mb-2" style={{ fontSize: "0.95rem" }}>
        {formatCurrency(lead.expectedValue)}
      </div>

      <div className="d-flex justify-content-between align-items-center small text-crm-muted mb-2 gap-2">
        <span className="text-truncate">
          <i className="bi bi-person me-1" />
          {lead.owner?.name || "Unassigned"}
        </span>
        {lead.nextFollowUp && (
          <span className="text-nowrap">
            <i className="bi bi-calendar me-1" />
            {formatDate(lead.nextFollowUp)}
          </span>
        )}
      </div>

      <select
        className="form-select form-select-sm"
        value={currentStage}
        disabled={isUpdating}
        onChange={(e) => onStageChange(lead._id, currentStage, e.target.value)}
        aria-label={`Change stage for ${lead.contactName}`}
        style={{ fontSize: "0.78rem", padding: "0.3rem 0.55rem" }}
      >
        {LEAD_STAGES.map((stage) => (
          <option key={stage} value={stage}>
            {STAGE_META[stage].label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default PipelineCard;
