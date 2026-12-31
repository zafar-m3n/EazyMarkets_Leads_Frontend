import React from "react";

const Field = ({ id, label, error, children }) => (
  <div className="w-full min-w-0">
    {label && (
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-muted">
        {label}
      </label>
    )}
    {children}
    {error && <p className="mt-1.5 text-[13px] text-danger-ink">{error}</p>}
  </div>
);

export default Field;
