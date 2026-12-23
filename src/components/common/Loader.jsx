function Loader({ fullScreen = false, message = "Loading..." }) {
  if (fullScreen) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "100vh", backgroundColor: "var(--crm-bg)" }}
      >
        <div
          className="spinner-border mb-3"
          role="status"
          style={{
            color: "var(--crm-green)",
            width: "2.4rem",
            height: "2.4rem",
          }}
        />
        <p className="text-crm-secondary fw-medium mb-0 small">{message}</p>
      </div>
    );
  }

  return (
    <div className="d-flex align-items-center justify-content-center py-5 gap-2 text-crm-secondary">
      <div
        className="spinner-border spinner-border-sm"
        role="status"
        style={{ color: "var(--crm-green)" }}
      />
      <span className="small fw-medium">{message}</span>
    </div>
  );
}

export default Loader;
