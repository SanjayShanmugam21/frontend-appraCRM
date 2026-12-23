function Input({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  icon,
  helperText,
  rightSlot,
  className = "",
  ...rest
}) {
  const inputId = id || name;

  return (
    <div className={`mb-3 ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </label>
      )}

      <div className={rightSlot ? "position-relative" : ""}>
        {icon && (
          <i
            className={`bi ${icon} position-absolute top-50 translate-middle-y text-crm-muted`}
            style={{ left: "0.85rem", pointerEvents: "none", zIndex: 2 }}
            aria-hidden="true"
          />
        )}

        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`form-control ${error ? "is-invalid" : ""}`.trim()}
          style={{
            ...(icon ? { paddingLeft: "2.35rem" } : {}),
            ...(rightSlot ? { paddingRight: "2.75rem" } : {}),
          }}
          {...rest}
        />

        {rightSlot && (
          <div
            className="position-absolute top-50 translate-middle-y"
            style={{ right: "0.65rem", zIndex: 2 }}
          >
            {rightSlot}
          </div>
        )}
      </div>

      {error && (
        <div className="invalid-feedback d-block mt-1">{error}</div>
      )}
      {!error && helperText && (
        <div className="form-text text-crm-muted">{helperText}</div>
      )}
    </div>
  );
}

export default Input;
