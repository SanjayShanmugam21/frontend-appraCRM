import { Link } from "react-router-dom";
import StatusBadge from "../common/StatusBadge";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

function LeadTable({
  leads = [],
  sortBy,
  sortOrder,
  onSort,
  onEdit,
  onArchive,
}) {
  const renderSortIcon = (field) => {
    if (sortBy !== field) {
      return <i className="bi bi-arrow-down-up ms-1 opacity-50 small" />;
    }
    return sortOrder === "asc" ? (
      <i className="bi bi-arrow-up ms-1 small text-crm-dark-green" />
    ) : (
      <i className="bi bi-arrow-down ms-1 small text-crm-dark-green" />
    );
  };

  const SortHeader = ({ field, label, className = "" }) => (
    <th className={className}>
      <button
        type="button"
        className="btn btn-link p-0 text-decoration-none text-uppercase fw-semibold d-inline-flex align-items-center"
        style={{
          color: "var(--crm-text-secondary)",
          fontSize: "0.78rem",
          letterSpacing: "0.04em",
        }}
        onClick={() => onSort(field)}
      >
        {label}
        {renderSortIcon(field)}
      </button>
    </th>
  );

  return (
    <>
      {/* Desktop / Tablet Table */}
      <div className="table-responsive d-none d-md-block">
        <table className="table crm-table align-middle">
          <thead>
            <tr>
              <SortHeader field="contactName" label="Contact" />
              <th>Company</th>
              <th>Main Requirement</th>
              <th>Phone / Email</th>
              <th>Source</th>
              <SortHeader field="expectedValue" label="Value" />
              <SortHeader field="stage" label="Stage" />
              <th>Owner</th>
              <SortHeader field="nextFollowUp" label="Next Follow-up" />
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead._id}>
                <td>
                  <Link
                    to={`/leads/${lead._id}`}
                    className="fw-semibold"
                    style={{ color: "var(--crm-dark-green)" }}
                  >
                    {lead.contactName}
                  </Link>
                </td>
                <td className="text-crm-secondary">{lead.company || "—"}</td>
                <td>
                  {lead.mainRequirement ? (
                    <span className="crm-badge crm-badge-primary">
                      {lead.mainRequirement}
                    </span>
                  ) : (
                    <span className="small text-crm-muted">—</span>
                  )}
                </td>
                <td>
                  <div className="small fw-medium">{lead.phone}</div>
                  {lead.email && (
                    <div className="small text-crm-muted">{lead.email}</div>
                  )}
                </td>
                <td>
                  <span className="small text-crm-secondary">
                    {lead.source || "Other"}
                  </span>
                </td>
                <td className="fw-semibold text-nowrap">
                  {formatCurrency(lead.expectedValue)}
                </td>
                <td>
                  <StatusBadge type="stage" value={lead.stage} />
                </td>
                <td className="small">{lead.owner?.name || "Unassigned"}</td>
                <td className="small text-crm-secondary text-nowrap">
                  {formatDate(lead.nextFollowUp)}
                </td>
                <td className="text-end text-nowrap">
                  <div className="d-inline-flex gap-1">
                    <Link
                      to={`/leads/${lead._id}`}
                      className="btn btn-sm btn-crm-outline px-2 py-1"
                      title="View details"
                      aria-label="View lead details"
                    >
                      <i className="bi bi-eye" />
                    </Link>
                    <button
                      type="button"
                      className="btn btn-sm btn-crm-outline px-2 py-1"
                      onClick={() => onEdit(lead)}
                      title="Edit lead"
                      aria-label="Edit lead"
                    >
                      <i className="bi bi-pencil" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-crm-outline px-2 py-1 text-danger"
                      onClick={() => onArchive(lead)}
                      title="Archive lead"
                      aria-label="Archive lead"
                    >
                      <i className="bi bi-archive" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Lead Cards */}
      <div className="d-md-none d-flex flex-column crm-mobile-lead-list">
        {leads.map((lead) => {
          const waDigits = (lead.phone || "").replace(/\D/g, "");
          return (
            <div key={lead._id} className="p-3 border-bottom">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div className="min-w-0">
                  <Link
                    to={`/leads/${lead._id}`}
                    className="fw-bold d-block text-truncate"
                    style={{ color: "var(--crm-dark-green)" }}
                  >
                    {lead.contactName}
                  </Link>
                  <div className="small text-crm-secondary text-truncate">
                    {lead.company || lead.source || "—"}
                  </div>
                  {lead.mainRequirement && (
                    <div className="mt-1">
                      <span className="crm-badge crm-badge-primary">
                        {lead.mainRequirement}
                      </span>
                    </div>
                  )}
                </div>
                <StatusBadge type="stage" value={lead.stage} />
              </div>

              <div className="d-flex flex-wrap gap-3 small text-crm-secondary mb-3">
                <span className="fw-semibold text-dark">
                  {formatCurrency(lead.expectedValue)}
                </span>
                <span>
                  <i className="bi bi-person me-1" />
                  {lead.owner?.name || "Unassigned"}
                </span>
                {lead.nextFollowUp && (
                  <span>
                    <i className="bi bi-calendar me-1" />
                    {formatDate(lead.nextFollowUp)}
                  </span>
                )}
              </div>

              <div className="d-flex flex-wrap gap-2">
                <a
                  href={`tel:${lead.phone}`}
                  className="btn btn-sm btn-crm-outline flex-grow-1"
                >
                  <i className="bi bi-telephone me-1" />
                  Call
                </a>
                {waDigits && (
                  <a
                    href={`https://wa.me/${waDigits}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-crm-outline flex-grow-1"
                  >
                    <i className="bi bi-whatsapp me-1" />
                    WhatsApp
                  </a>
                )}
                <Link
                  to={`/leads/${lead._id}`}
                  className="btn btn-sm btn-crm-primary flex-grow-1"
                >
                  Open
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default LeadTable;
