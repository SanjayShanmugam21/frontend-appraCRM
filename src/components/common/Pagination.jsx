function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.total === 0) return null;

  const { page, limit, total, totalPages, hasPrevPage, hasNextPage } = pagination;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  if (totalPages <= 1) {
    return (
      <div className="d-flex justify-content-between align-items-center px-3 py-3 border-top small text-crm-secondary">
        <span>
          Showing <strong>{start}</strong>–<strong>{end}</strong> of{" "}
          <strong>{total}</strong>
        </span>
      </div>
    );
  }

  const pageNumbers = [];
  for (let p = 1; p <= totalPages; p += 1) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
      pageNumbers.push(p);
    } else if (pageNumbers[pageNumbers.length - 1] !== "...") {
      pageNumbers.push("...");
    }
  }

  return (
    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 px-3 py-3 border-top">
      <div className="small text-crm-secondary">
        Showing <strong>{start}</strong>–<strong>{end}</strong> of{" "}
        <strong>{total}</strong>
      </div>

      <nav aria-label="Pagination">
        <ul className="pagination pagination-sm mb-0 gap-1">
          <li className={`page-item ${!hasPrevPage ? "disabled" : ""}`}>
            <button
              type="button"
              className="page-link rounded"
              onClick={() => onPageChange(page - 1)}
              disabled={!hasPrevPage}
            >
              Prev
            </button>
          </li>

          {pageNumbers.map((num, idx) =>
            num === "..." ? (
              <li key={`ellipsis-${idx}`} className="page-item disabled">
                <span className="page-link border-0 bg-transparent">…</span>
              </li>
            ) : (
              <li
                key={num}
                className={`page-item ${num === page ? "active" : ""}`}
              >
                <button
                  type="button"
                  className="page-link rounded"
                  style={
                    num === page
                      ? {
                          backgroundColor: "var(--crm-green)",
                          borderColor: "var(--crm-green)",
                        }
                      : undefined
                  }
                  onClick={() => onPageChange(num)}
                >
                  {num}
                </button>
              </li>
            )
          )}

          <li className={`page-item ${!hasNextPage ? "disabled" : ""}`}>
            <button
              type="button"
              className="page-link rounded"
              onClick={() => onPageChange(page + 1)}
              disabled={!hasNextPage}
            >
              Next
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default Pagination;
