import { NavLink } from "react-router-dom";

function MobileNavigation() {
  return (
    <nav className="crm-mobile-nav" aria-label="Mobile Navigation">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          `crm-mobile-nav-item ${isActive ? "active" : ""}`
        }
      >
        <i className="bi bi-grid-1x2" />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/leads"
        end
        className={({ isActive }) =>
          `crm-mobile-nav-item ${isActive ? "active" : ""}`
        }
      >
        <i className="bi bi-people" />
        <span>Leads</span>
      </NavLink>

      <NavLink
        to="/leads/new"
        aria-label="Add Lead"
        className="crm-mobile-nav-fab"
      >
        <i className="bi bi-plus-lg" />
      </NavLink>

      <NavLink
        to="/pipeline"
        className={({ isActive }) =>
          `crm-mobile-nav-item ${isActive ? "active" : ""}`
        }
      >
        <i className="bi bi-kanban" />
        <span>Pipeline</span>
      </NavLink>

      <NavLink
        to="/follow-ups"
        className={({ isActive }) =>
          `crm-mobile-nav-item ${isActive ? "active" : ""}`
        }
      >
        <i className="bi bi-calendar-check" />
        <span>Follow-ups</span>
      </NavLink>
    </nav>
  );
}

export default MobileNavigation;
