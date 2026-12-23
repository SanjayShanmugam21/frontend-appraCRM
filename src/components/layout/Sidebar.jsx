import { NavLink } from "react-router-dom";

const PRIMARY_NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: "bi-grid-1x2", end: true },
  { to: "/leads", label: "Leads", icon: "bi-people", end: true },
  { to: "/leads/new", label: "Add Lead", icon: "bi-person-plus", end: true },
  { to: "/pipeline", label: "Pipeline", icon: "bi-kanban", end: true },
  { to: "/follow-ups", label: "Follow-ups", icon: "bi-calendar-check", end: true },
];

const MANAGE_NAV_ITEMS = [
  { to: "/team-members", label: "Team Members", icon: "bi-person-badge", end: true },
];

function Sidebar({ isOpen, onClose, onLogout }) {
  return (
    <>
      <div
        className={`crm-sidebar-backdrop ${isOpen ? "is-open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`crm-sidebar ${isOpen ? "is-open" : ""}`}>
        <div className="crm-brand justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <span className="crm-brand-mark">A</span>
            <div>
              <div className="crm-brand-title">Appra CRM</div>
              <div className="crm-brand-sub">Lead Management</div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-sm text-white d-lg-none p-1 border-0"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <nav aria-label="Main Navigation" className="flex-grow-1 overflow-auto">
          <div className="crm-nav-section-label">Workspace</div>
          <ul className="crm-nav-list mb-3">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `crm-nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <i className={`bi ${item.icon}`} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="crm-nav-section-label">Administration</div>
          <ul className="crm-nav-list">
            {MANAGE_NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `crm-nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <i className={`bi ${item.icon}`} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="crm-sidebar-footer">
          {onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="crm-nav-link w-100 border-0 bg-transparent text-start"
            >
              <i className="bi bi-box-arrow-left" />
              <span>Sign Out</span>
            </button>
          ) : (
            <div className="px-2 py-1 small" style={{ color: "rgba(255,255,255,0.6)" }}>
              <i className="bi bi-shield-check me-2" />
              Admin Portal
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
