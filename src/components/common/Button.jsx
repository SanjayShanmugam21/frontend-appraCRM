function Button({
  children,
  type = "button",
  variant = "primary",
  size = "",
  icon = "",
  loading = false,
  disabled = false,
  fullWidth = false,
  className = "",
  onClick,
  ...rest
}) {
  const variantClass =
    variant === "outline"
      ? "btn-crm-outline"
      : variant === "danger"
      ? "btn-danger"
      : variant === "light"
      ? "btn-light border"
      : variant === "link"
      ? "btn-link text-decoration-none p-0"
      : "btn-crm-primary";

  const sizeClass = size ? `btn-${size}` : "";
  const widthClass = fullWidth ? "w-100" : "";

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`btn d-inline-flex align-items-center justify-content-center gap-2 ${variantClass} ${sizeClass} ${widthClass} ${className}`.trim()}
      {...rest}
    >
      {loading ? (
        <span
          className="spinner-border spinner-border-sm"
          role="status"
          aria-hidden="true"
        />
      ) : (
        icon && <i className={`bi ${icon}`} aria-hidden="true" />
      )}
      <span>{children}</span>
    </button>
  );
}

export default Button;
