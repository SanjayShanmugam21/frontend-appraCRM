import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center p-4"
      style={{ backgroundColor: "var(--crm-bg)" }}
    >
      <div className="crm-card p-5 text-center" style={{ maxWidth: "460px" }}>
        <div
          className="fw-bold mb-2"
          style={{ fontSize: "3.2rem", color: "var(--crm-dark-green)" }}
        >
          404
        </div>
        <h1 className="h4 fw-bold mb-2">Page not found</h1>
        <p className="text-crm-secondary small mb-4">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn btn-crm-primary">
          <i className="bi bi-arrow-left me-2" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
