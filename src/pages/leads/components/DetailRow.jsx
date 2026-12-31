import React from "react";
import Icon from "@/components/ui/Icon";

const DetailRow = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 py-3">
    <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
      <Icon icon={icon} width={18} />
    </div>

    <div className="min-w-0">
      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">{label}</div>
      <div className="mt-1 break-words text-sm font-medium text-gray-900">{value || "N/A"}</div>
    </div>
  </div>
);

export default DetailRow;
