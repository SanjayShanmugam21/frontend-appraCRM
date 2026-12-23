import { useState } from "react";
import { STAGE_META } from "../../utils/constants";
import { formatCurrency } from "../../utils/formatCurrency";
import PipelineCard from "./PipelineCard";

function PipelineColumn({
  column,
  updatingLeadId,
  onStageChange,
  onDragStart,
  onDropLead,
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const meta = STAGE_META[column.stage] || {
    label: column.stage,
    badgeClass: "crm-badge-neutral",
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    onDropLead(e, column.stage);
  };

  return (
    <div
      className={`crm-pipeline-col ${isDragOver ? "is-drag-over" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="crm-pipeline-col-header">
        <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
          <span className={`crm-badge ${meta.badgeClass}`}>{meta.label}</span>
          <span className="small fw-semibold text-crm-secondary">
            {column.count}
          </span>
        </div>
        <div className="small text-crm-muted fw-medium">
          {formatCurrency(column.totalExpectedValue)}
        </div>
      </div>

      <div className="crm-pipeline-col-body">
        {column.leads.length === 0 ? (
          <div className="text-center py-4 px-2 small text-crm-muted">
            Drop a lead here
          </div>
        ) : (
          column.leads.map((lead) => (
            <PipelineCard
              key={lead._id}
              lead={lead}
              currentStage={column.stage}
              isUpdating={updatingLeadId === lead._id}
              onStageChange={onStageChange}
              onDragStart={onDragStart}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default PipelineColumn;
