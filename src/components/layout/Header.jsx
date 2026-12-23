import { Link } from "react-router-dom";

function Header({
  title = "Dashboard",
  subtitle = "Manage your sales pipeline and follow-ups",
  adminName = "Admin",
  onMenuClick,
}) {
  const initials = adminName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <header className="crm-header">
      <div className="d-flex align-items-center gap-3 min-w-0">
        <button
          type="button"
          className="btn btn-crm-outline d-lg-none px-2 py-1"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <i className="bi bi-list fs-5" />
        </button>

        <div className="min-w-0">
          <h1 className="crm-header-title text-truncate">{title}</h1>
          {subtitle && (
            <p className="crm-header-subtitle text-truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 gap-sm-3 flex-shrink-0">
        <Link
          to="/leads/new"
          className="btn btn-crm-primary btn-sm d-none d-sm-inline-flex align-items-center gap-2 px-3 py-2"
        >
          <i className="bi bi-plus-lg" />
          <span>Add Lead</span>
        </Link>

        <div className="d-flex align-items-center gap-2 ps-sm-3 crm-header-profile">
          <span className="crm-avatar" aria-hidden="true">
            {initials || "A"}
          </span>
          <div className="d-none d-md-block lh-sm">
            <div className="fw-semibold" style={{ fontSize: "0.86rem" }}>
              {adminName}
            </div>
            <div className="text-crm-muted" style={{ fontSize: "0.73rem" }}>
              Administrator
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
