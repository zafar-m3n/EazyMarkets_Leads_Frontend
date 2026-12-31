import React from "react";
import EmptyState from "@/components/ui/EmptyState";

const SKELETON_ROWS = Array.from({ length: 5 }, (_, id) => ({ id }));

const Table = ({ columns = [], data = [], renderCell, emptyMessage = "No records found.", loading = false }) => {
  if (!loading && data.length === 0) return <EmptyState title={emptyMessage} />;

  const rows = loading ? SKELETON_ROWS : data;
  const cell = (row, col) => {
    if (loading) return <span className="skeleton block h-4 w-24" />;
    return renderCell ? renderCell(row, col) : row[col.key];
  };

  return (
    <>
      <div className="relative hidden overflow-x-auto app-scrollbar md:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-line text-left text-[13px] text-muted">
              {columns.map((col) => (
                <th key={col.key} className="px-5 py-3 font-medium whitespace-nowrap">
                  {col.key === "actions" ? <span className="sr-only">{col.label}</span> : col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row, i) => (
              <tr key={row.id ?? i} className="transition-colors hover:bg-raised">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-5 py-3 whitespace-nowrap tabular-nums ${col.key === "actions" ? "text-right" : ""}`}
                  >
                    {cell(row, col)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line md:hidden">
        {rows.map((row, i) => (
          <li key={row.id ?? i} className="space-y-2 p-4">
            {columns.map((col) => (
              <div key={col.key} className="flex items-center justify-between gap-4">
                <span className="shrink-0 text-[13px] text-muted">{col.key === "actions" ? "" : col.label}</span>
                <div className="min-w-0 truncate text-right">{cell(row, col)}</div>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </>
  );
};

export default Table;
