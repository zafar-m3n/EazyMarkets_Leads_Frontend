import React from "react";
import Icon from "@/components/ui/Icon";

const Segmented = ({ label, value, onChange, options, className = "" }) => (
  <div role="group" aria-label={label} className={`inline-flex rounded-lg bg-raised p-1 ${className}`}>
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-colors ${
          option.value === value ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
        }`}
      >
        {option.icon && <Icon icon={option.icon} width={15} />}
        {option.label}
      </button>
    ))}
  </div>
);

export default Segmented;
