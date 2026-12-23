import { useEffect } from "react";

function Modal({ isOpen, title, subtitle, onClose, children, size = "md" }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidth =
    size === "lg" ? "680px" : size === "sm" ? "400px" : "480px";

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: "rgba(21, 33, 31, 0.48)", zIndex: 1060 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="crm-card w-100 shadow"
        style={{ maxWidth, maxHeight: "90vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex align-items-start justify-content-between p-4 pb-3 border-bottom">
          <div>
            <h2 className="h5 fw-bold mb-0">{title}</h2>
            {subtitle && (
              <p className="text-crm-secondary small mb-0 mt-1">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            aria-label="Close modal"
          />
        </div>

        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

export default Modal;
