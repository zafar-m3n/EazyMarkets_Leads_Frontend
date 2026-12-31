import React from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/form/Select";

const PAGE_SIZES = [10, 25, 50, 100, 200].map((size) => ({
  value: size,
  label: String(size),
}));

const GAP = "…";

// The first page, the last page, and the ones next to the current page
const getPageItems = (current, total) => {
  const pages = [1, current - 1, current, current + 1, total].filter((page) => page >= 1 && page <= total);
  return [...new Set(pages)].flatMap((page, i, list) => (i > 0 && page - list[i - 1] > 1 ? [GAP, page] : [page]));
};

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  limit,
  onLimitChange,
  pageSizes = PAGE_SIZES,
  total,
  className = "",
}) => {
  const lastPage = Math.max(1, totalPages);

  const handleJump = (e) => {
    e.preventDefault();
    const page = Math.floor(Number(new FormData(e.target).get("page")));
    if (page) onPageChange(Math.min(Math.max(page, 1), lastPage));
  };

  return (
    <nav
      aria-label="Pages"
      className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-[13px] text-muted ${className}`}
    >
      <div className="flex items-center gap-4">
        {total != null && (
          <span className="tabular-nums">
            {total === 0 ? 0 : (currentPage - 1) * limit + 1}–{Math.min(currentPage * limit, total)} of{" "}
            {total.toLocaleString()}
          </span>
        )}
        {onLimitChange && (
          <div className="flex items-center gap-2">
            <span id="rows-per-page">Rows</span>
            <div className="w-20">
              <Select
                aria-labelledby="rows-per-page"
                value={limit}
                onChange={(value) => onLimitChange(Number(value))}
                options={pageSizes}
                isSearchable={false}
                menuPlacement="auto"
              />
            </div>
          </div>
        )}
      </div>

      {lastPage > 1 && (
        <div className="flex items-center gap-1">
          {lastPage > 5 && (
            <form onSubmit={handleJump} className="mr-3 hidden items-center gap-2 sm:flex">
              <label htmlFor="go-to-page">Go to page</label>
              <input
                id="go-to-page"
                name="page"
                type="number"
                min={1}
                max={lastPage}
                placeholder={`1–${lastPage}`}
                className="field !min-h-9 !w-20 !py-1 text-[13px]"
              />
            </form>
          )}
          <Button
            variant="ghost"
            size="icon"
            icon="lucide:chevron-left"
            aria-label="Previous page"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
          />
          {getPageItems(currentPage, lastPage).map((item, i) =>
            item === GAP ? (
              <span key={`gap-${i}`} className="px-1">
                {GAP}
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={`h-9 min-w-9 rounded-lg px-2 font-medium tabular-nums transition-colors ${
                  item === currentPage ? "bg-accent-soft text-accent-ink" : "hover:bg-hover hover:text-ink"
                }`}
              >
                {item}
              </button>
            ),
          )}
          <Button
            variant="ghost"
            size="icon"
            icon="lucide:chevron-right"
            aria-label="Next page"
            disabled={currentPage >= lastPage}
            onClick={() => onPageChange(currentPage + 1)}
          />
        </div>
      )}
    </nav>
  );
};

export default Pagination;
