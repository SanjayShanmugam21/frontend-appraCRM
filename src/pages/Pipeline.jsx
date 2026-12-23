import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import * as leadService from "../services/leadService";
import { OPEN_STAGE_SET, recomputeSummary } from "./pipelineHelpers";
import { formatCurrency } from "../utils/formatCurrency";
import PipelineColumn from "../components/pipeline/PipelineColumn";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import Button from "../components/common/Button";

function Pipeline() {
  const [stages, setStages] = useState([]);
  const [summary, setSummary] = useState({
    totalLeads: 0,
    totalExpectedValue: 0,
    openPipelineValue: 0,
    wonValue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingLeadId, setUpdatingLeadId] = useState(null);
  const [error, setError] = useState("");

  const loadPipeline = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const data = await leadService.getPipeline();
      setStages(data.stages || []);
      setSummary(data.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  const moveLead = async (leadId, fromStage, toStage) => {
    if (!leadId || fromStage === toStage) return;

    const previousStages = stages;
    const previousSummary = summary;

    // Optimistically move card immediately for snappy feedback
    let movedLead = null;
    const nextStages = stages.map((col) => {
      if (col.stage === fromStage) {
        const remaining = col.leads.filter((item) => {
          if (item._id === leadId) {
            movedLead = { ...item, stage: toStage };
            return false;
          }
          return true;
        });
        return {
          ...col,
          leads: remaining,
          count: remaining.length,
          totalExpectedValue: remaining.reduce(
            (sum, item) => sum + Number(item.expectedValue || 0),
            0
          ),
        };
      }
      return col;
    });

    if (movedLead) {
      const updatedStages = nextStages.map((col) => {
        if (col.stage === toStage) {
          const added = [movedLead, ...col.leads];
          return {
            ...col,
            leads: added,
            count: added.length,
            totalExpectedValue: added.reduce(
              (sum, item) => sum + Number(item.expectedValue || 0),
              0
            ),
          };
        }
        return col;
      });
      setStages(updatedStages);
      setSummary(recomputeSummary(updatedStages, OPEN_STAGE_SET));
    }

    setUpdatingLeadId(leadId);
    setError("");

    try {
      await leadService.updateLeadStage(leadId, toStage);
    } catch (err) {
      // Restore previous UI state on API failure
      setStages(previousStages);
      setSummary(previousSummary);
      setError(err.message || "Failed to update lead stage. Changes reverted.");
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const handleDragStart = (e, lead, fromStage) => {
    e.dataTransfer.setData("text/plain", JSON.stringify({ leadId: lead._id, fromStage }));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDropLead = (e, toStage) => {
    try {
      const raw = e.dataTransfer.getData("text/plain");
      if (!raw) return;
      const { leadId, fromStage } = JSON.parse(raw);
      moveLead(leadId, fromStage, toStage);
    } catch {
      // Ignore invalid external drag payloads
    }
  };

  if (loading) {
    return <Loader message="Loading sales pipeline..." />;
  }

  return (
    <div className="d-flex flex-column gap-3">
      <ErrorMessage message={error} onDismiss={() => setError("")} />

      {/* Summary & Action Bar */}
      <div className="crm-card p-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div className="d-flex flex-wrap align-items-center gap-4">
          <div>
            <div className="small text-crm-muted">Active Deals</div>
            <div className="fw-bold fs-5">{summary.totalLeads}</div>
          </div>
          <div>
            <div className="small text-crm-muted">Open Pipeline</div>
            <div className="fw-bold fs-5 text-crm-dark-green">
              {formatCurrency(summary.openPipelineValue)}
            </div>
          </div>
          <div>
            <div className="small text-crm-muted">Won Value</div>
            <div className="fw-bold fs-5">
              {formatCurrency(summary.wonValue)}
            </div>
          </div>
        </div>

        <div className="d-flex gap-2">
          <Button
            variant="outline"
            size="sm"
            icon="bi-arrow-clockwise"
            loading={refreshing}
            onClick={() => loadPipeline({ silent: true })}
          >
            Refresh
          </Button>
          <Link to="/leads/new" className="btn btn-crm-primary btn-sm px-3">
            <i className="bi bi-plus-lg me-1" />
            Add Lead
          </Link>
        </div>
      </div>

      {/* Horizontal 6-Stage Kanban Board */}
      <div className="crm-pipeline-board">
        {stages.map((column) => (
          <PipelineColumn
            key={column.stage}
            column={column}
            updatingLeadId={updatingLeadId}
            onStageChange={moveLead}
            onDragStart={handleDragStart}
            onDropLead={handleDropLead}
          />
        ))}
      </div>
    </div>
  );
}

export default Pipeline;
