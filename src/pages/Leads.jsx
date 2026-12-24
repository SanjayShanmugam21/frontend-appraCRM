import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import useDebounce from "../hooks/useDebounce";
import useLeads from "../hooks/useLeads";
import * as leadService from "../services/leadService";
import * as teamService from "../services/teamService";
import {
  LEAD_STAGES,
  STAGE_META,
  LEAD_SOURCES,
  MAIN_REQUIREMENTS,
} from "../utils/constants";
import SearchBar from "../components/common/SearchBar";
import Select from "../components/common/Select";
import Pagination from "../components/common/Pagination";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Button from "../components/common/Button";
import LeadTable from "../components/leads/LeadTable";
import LeadForm from "../components/leads/LeadForm";

function Leads() {
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 350);

  const [stageFilter, setStageFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [mainRequirementFilter, setMainRequirementFilter] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);

  const [teamMembers, setTeamMembers] = useState([]);
  const [editingLead, setEditingLead] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  const [editFieldErrors, setEditFieldErrors] = useState([]);

  const [archivingLead, setArchivingLead] = useState(null);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Load team members for owner filter & edit dropdown
  useEffect(() => {
    let active = true;
    teamService
      .getTeamMembers({ activeOnly: "true" })
      .then((list) => {
        if (active) setTeamMembers(list);
      })
      .catch(() => {
        // Non-blocking: lead listing still works even if dropdown fails
      });
    return () => {
      active = false;
    };
  }, []);

  // Reset to page 1 when filters or search change
  useEffect(() => {
    setPage(1);
  }, [
    debouncedSearch,
    stageFilter,
    ownerFilter,
    sourceFilter,
    mainRequirementFilter,
    sortBy,
    sortOrder,
  ]);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch.trim(),
      stage: stageFilter,
      owner: ownerFilter,
      source: sourceFilter,
      mainRequirement: mainRequirementFilter,
      sortBy,
      sortOrder,
      page,
      limit: 10,
    }),
    [
      debouncedSearch,
      stageFilter,
      ownerFilter,
      sourceFilter,
      mainRequirementFilter,
      sortBy,
      sortOrder,
      page,
    ]
  );

  const { leads, pagination, loading, error, setError, refetch } =
    useLeads(queryParams);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const hasActiveFilters = Boolean(
    searchInput ||
      stageFilter ||
      ownerFilter ||
      sourceFilter ||
      mainRequirementFilter
  );

  const handleResetFilters = () => {
    setSearchInput("");
    setStageFilter("");
    setOwnerFilter("");
    setSourceFilter("");
    setMainRequirementFilter("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  };

  const handleEditSubmit = async (payload) => {
    if (!editingLead) return;
    setEditLoading(true);
    setEditError("");
    setEditFieldErrors([]);
    try {
      await leadService.updateLead(editingLead._id, payload);
      setEditingLead(null);
      setSuccessMsg("Lead updated successfully.");
      await refetch();
    } catch (err) {
      setEditError(err.message);
      setEditFieldErrors(err.errors || []);
    } finally {
      setEditLoading(false);
    }
  };

  const handleArchiveConfirm = async () => {
    if (!archivingLead) return;
    setArchiveLoading(true);
    setError("");
    try {
      await leadService.archiveLead(archivingLead._id);
      setSuccessMsg(`"${archivingLead.contactName}" has been archived.`);
      setArchivingLead(null);
      await refetch();
    } catch (err) {
      setError(err.message);
      setArchivingLead(null);
    } finally {
      setArchiveLoading(false);
    }
  };

  const stageOptions = LEAD_STAGES.map((stage) => ({
    value: stage,
    label: STAGE_META[stage].label,
  }));

  const ownerOptions = teamMembers.map((member) => ({
    value: member._id,
    label: member.name,
  }));

  const sourceOptions = LEAD_SOURCES.map((source) => ({
    value: source,
    label: source,
  }));

  const mainRequirementOptions = MAIN_REQUIREMENTS.map((req) => ({
    value: req,
    label: req,
  }));

  return (
    <div className="d-flex flex-column gap-3">
      {successMsg && (
        <div
          className="alert border-0 rounded-3 d-flex align-items-center justify-content-between mb-0"
          style={{
            backgroundColor: "var(--crm-light-green)",
            color: "var(--crm-dark-green)",
          }}
        >
          <span>
            <i className="bi bi-check-circle-fill me-2" />
            {successMsg}
          </span>
          <button
            type="button"
            className="btn-close btn-sm"
            onClick={() => setSuccessMsg("")}
            aria-label="Close"
          />
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError("")} />

      {/* Search & Filters Card */}
      <div className="crm-card p-3">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-lg-3">
            <SearchBar
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Search name, company, or phone..."
            />
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <Select
              name="mainRequirementFilter"
              value={mainRequirementFilter}
              onChange={(e) => setMainRequirementFilter(e.target.value)}
              options={mainRequirementOptions}
              placeholder="All requirements"
              className="mb-0"
              aria-label="Filter by main requirement"
            />
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <Select
              name="stageFilter"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              options={stageOptions}
              placeholder="All stages"
              className="mb-0"
              aria-label="Filter by stage"
            />
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <Select
              name="ownerFilter"
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              options={ownerOptions}
              placeholder="All owners"
              className="mb-0"
              aria-label="Filter by owner"
            />
          </div>

          <div className="col-6 col-md-4 col-lg-1">
            <Select
              name="sourceFilter"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              options={sourceOptions}
              placeholder="Sources"
              className="mb-0"
              aria-label="Filter by source"
            />
          </div>

          <div className="col-12 col-md-8 col-lg-2 d-flex justify-content-end gap-2">
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                icon="bi-x-lg"
              >
                Reset
              </Button>
            )}
            <Link
              to="/leads/new"
              className="btn btn-crm-primary btn-sm px-3 py-2 d-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-plus-lg" />
              <span>Add</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Leads Table Card */}
      <div className="crm-card overflow-hidden">
        {loading ? (
          <Loader message="Loading leads..." />
        ) : leads.length === 0 ? (
          <EmptyState
            icon="bi-people"
            title={hasActiveFilters ? "No matching leads" : "No leads yet"}
            message={
              hasActiveFilters
                ? "Try clearing or adjusting your search and filter criteria."
                : "Create your first lead to start managing your sales pipeline."
            }
            action={
              hasActiveFilters ? (
                <Button variant="outline" size="sm" onClick={handleResetFilters}>
                  Clear Filters
                </Button>
              ) : (
                <Link to="/leads/new" className="btn btn-crm-primary btn-sm">
                  <i className="bi bi-plus-lg me-1" />
                  Add Lead
                </Link>
              )
            }
          />
        ) : (
          <>
            <LeadTable
              leads={leads}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              onEdit={(lead) => {
                setEditError("");
                setEditFieldErrors([]);
                setEditingLead(lead);
              }}
              onArchive={(lead) => setArchivingLead(lead)}
            />
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Edit Lead Modal */}
      {editingLead && (
        <Modal
          isOpen={Boolean(editingLead)}
          title="Edit Lead"
          subtitle={`Updating ${editingLead.contactName}`}
          size="lg"
          onClose={() => !editLoading && setEditingLead(null)}
        >
          <LeadForm
            initialValues={editingLead}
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
            onCancel={() => setEditingLead(null)}
          />
        </Modal>
      )}

      {/* Archive Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(archivingLead)}
        title="Archive Lead"
        message={`Archive "${archivingLead?.contactName || ""}"? It will be hidden from active listings, pipeline, and dashboard stats, but its history will be preserved.`}
        confirmLabel="Archive Lead"
        loading={archiveLoading}
        onConfirm={handleArchiveConfirm}
        onCancel={() => !archiveLoading && setArchivingLead(null)}
      />
    </div>
  );
}

export default Leads;
