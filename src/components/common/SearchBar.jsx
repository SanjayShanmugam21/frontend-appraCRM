function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
}) {
  return (
    <div className={`position-relative ${className}`.trim()}>
      <i
        className="bi bi-search position-absolute top-50 translate-middle-y text-crm-muted"
        style={{ left: "0.85rem", pointerEvents: "none" }}
        aria-hidden="true"
      />
      <input
        type="search"
        className="form-control"
        maxLength={100}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          paddingLeft: "2.35rem",
          paddingRight: value ? "2.25rem" : "0.85rem",
        }}
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          className="btn btn-sm position-absolute top-50 translate-middle-y border-0 text-crm-muted p-0"
          style={{ right: "0.75rem" }}
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <i className="bi bi-x-circle-fill" />
        </button>
      )}
    </div>
  );
}

export default SearchBar;
